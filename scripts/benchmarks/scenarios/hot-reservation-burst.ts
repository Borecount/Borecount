import {
  balanceIs,
  capacityReject,
  concurrentReplays,
  provisionHot,
} from '../fixtures/hot-account';
import type { Scenario } from '../scenarios';

export function burstMatches(
  requests: number,
  capacity: number,
  accepted: number,
  rejected: number,
) {
  return accepted === capacity && rejected === requests - capacity;
}

export default {
  async setup(context) {
    const { services, reconcile, namespace, concurrency, smoke } = context;
    const requests = smoke ? 100 : 1000;
    const capacity = smoke ? 10 : 100;
    const initial = BigInt(capacity);
    const { tenantId, wallet, offsets, spend, fundingTransactionId } = await provisionHot(
      context,
      'Hot reservation burst',
      initial,
    );
    const canary = await provisionHot({ ...context, concurrency: 1 }, 'Burst canary', 2n);
    const canaryHold = await services.holds.create(canary.spend(0, `${namespace}-canary-hold`, 1n));
    if (
      !canaryHold.created ||
      canaryHold.state !== 'HELD' ||
      canaryHold.remainingAmountMinor !== 1n
    ) {
      throw new Error('Canary reservation was not created');
    }
    const accepted = new Map<string, number>();
    let gate: Promise<void> | undefined;
    const scenarioCounts: Record<string, number> = {};

    const readBalance = () =>
      reconcile(tenantId, async (tx) => {
        const [row] = await tx.unsafe<{ posted: string; reserved: string }[]>(
          `
        select balance_minor::text as posted, reserved_delta_minor::text as reserved
        from accounts where id = $1
      `,
          [wallet],
        );
        return row;
      });

    return {
      dataCounts: {
        tenants: 2,
        assets: 2,
        ledgers: 2,
        accounts: concurrency + 5,
        workerOffsets: concurrency,
        initialPostings: 2,
        initialReservations: 1,
        offeredReservations: requests,
        initialWalletMinor: capacity,
      },
      scenarioCounts,
      measurementLimit: requests,
      skipWarmup: true,
      async run(op) {
        // Release the first wave after the runner has started its worker loops.
        gate ??= new Promise((resolve) => setImmediate(resolve));
        await gate;

        try {
          const hold = await services.holds.create(
            spend(op.worker, `${namespace}-burst-${op.sequence}`, 1n),
          );
          if (!hold.created || hold.state !== 'HELD' || hold.remainingAmountMinor !== 1n) {
            throw new Error('Bounded burst unexpectedly replayed or returned an invalid hold');
          }
          accepted.set(hold.holdId, op.worker);
          return { kind: 'success' };
        } catch (error) {
          if (capacityReject(error, wallet)) return { kind: 'expectedReject' };
          throw error;
        }
      },
      async verify(_warmup, measurement) {
        scenarioCounts.committedReservations = accepted.size;
        scenarioCounts.committedReservationsPerSecond =
          measurement.wallMs > 0 ? (accepted.size * 1000) / measurement.wallMs : 0;
        const preVoid = await readBalance();
        const state = await reconcile(tenantId, async (tx) => {
          const [totals] = await tx.unsafe<
            {
              holds: number;
              references: number;
              valid: number;
              postings: number;
              entries: number;
            }[]
          >(`
            select count(*)::int as holds, count(distinct reference)::int as references,
              count(*) filter (where state = 'HELD' and remaining_amount_minor = 1 and h.entries = 2
                and h.unit_entries = 2 and h.net = 0)::int as valid,
              (select count(*)::int from transactions) as postings,
              (select count(*)::int from entries) as entries
            from holds left join lateral (
              select count(*) as entries, count(*) filter (where abs(signed_amount_minor) = 1) as unit_entries,
                sum(signed_amount_minor) as net from hold_entries where hold_id = holds.id
            ) h on true
          `);
          const offsetsState = await tx.unsafe<{ id: string; reserved: string; entries: number }[]>(
            `
            select a.id, a.reserved_delta_minor::text as reserved, count(he.id)::int as entries
            from accounts a left join hold_entries he on he.account_id = a.id
            where a.id <> $1 group by a.id
          `,
            [wallet],
          );
          return {
            totals,
            offsetsState: new Map(offsetsState.map((row) => [row.id, row])),
          };
        });
        const visible = async (
          viewer: string,
          holdId: string,
          postingId: string,
          expected: boolean,
        ) => {
          const [row] = await reconcile(viewer, (tx) =>
            tx.unsafe<
              {
                hold: boolean;
                entries: number;
                posting: boolean;
              }[]
            >(
              `
            select exists (select from holds where id = $1) as hold,
              (select count(*)::int from hold_entries where hold_id = $1) as entries,
              exists (select from transactions where id = $2) as posting
          `,
              [holdId, postingId],
            ),
          );
          return (
            row?.hold === expected && row.entries === (expected ? 2 : 0) && row.posting === expected
          );
        };
        const firstHold = accepted.keys().next().value;
        const tenantIsolation =
          firstHold !== undefined &&
          (await visible(tenantId, firstHold, fundingTransactionId, true)) &&
          (await visible(canary.tenantId, canaryHold.holdId, canary.fundingTransactionId, true)) &&
          (await visible(tenantId, canaryHold.holdId, canary.fundingTransactionId, false)) &&
          (await visible(canary.tenantId, firstHold, fundingTransactionId, false));
        const canaryReleased = await services.holds.void({
          tenantId: canary.tenantId,
          holdId: canaryHold.holdId,
        });
        const counts = offsets.map(() => 0);
        let voids = 0;
        for (const [holdId, worker] of accepted) {
          counts[worker]++;
          if ((await services.holds.void({ tenantId, holdId })).voided) voids++;
        }
        const afterVoid = await readBalance();
        const [terminal] = await reconcile(tenantId, (tx) =>
          tx.unsafe<{ active: number; restored: boolean }[]>(`
            select (select count(*)::int from holds where state <> 'VOIDED' or remaining_amount_minor <> 0) as active,
              (select bool_and(reserved_delta_minor = 0) from accounts) as restored
          `),
        );
        const numRejected = measurement.outcomes.expectedReject.samples;
        Object.assign(scenarioCounts, {
          approvedReservations: accepted.size,
          capacityRejections: numRejected,
          voids,
        });

        return {
          conservation:
            measurement.logicalOperations === requests &&
            burstMatches(requests, capacity, accepted.size, numRejected),
          stateBeforeVoid:
            !!preVoid &&
            balanceIs(preVoid.posted, preVoid.reserved, initial, initial) &&
            offsets.every(
              (offset, worker) =>
                state.offsetsState.get(offset)?.reserved === '0' &&
                state.offsetsState.get(offset)?.entries === counts[worker],
            ),
          reservationEntries:
            state.totals?.holds === capacity &&
            state.totals.references === capacity &&
            state.totals.valid === capacity &&
            state.totals.postings === 1 &&
            state.totals.entries === 2,
          stateAfterVoid:
            voids === capacity &&
            !!afterVoid &&
            balanceIs(afterVoid.posted, afterVoid.reserved, initial, 0n) &&
            terminal?.active === 0 &&
            terminal.restored,
          tenantIsolation,
          canaryReleased: canaryReleased.voided,
          ...(await concurrentReplays(context)),
        };
      },
      async cleanup() {
        // Trial teardown owns the database.
      },
    };
  },
} satisfies Scenario;
