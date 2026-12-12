import { balanceIs, capacityReject, provisionHot } from '../fixtures/hot-account';
import type { Scenario } from '../scenarios';
import { postingReference } from './independent-postings';

export default {
  async setup(context) {
    const { services, reconcile, createTenant, namespace, seed, concurrency } = context;
    const amount = BigInt((seed % 347) + 1);
    const initial = 1_000_000_000n * amount;
    const { tenantId, wallet, offsets, clearing, spend } = await provisionHot(
      context,
      'Hot postings',
      initial,
    );
    const canary = await createTenant(`hot-canary-${namespace}`);
    const effects = offsets.map(() => 0);
    const scenarioCounts: Record<string, number> = {};

    return {
      dataCounts: {
        tenants: 2,
        assets: 1,
        ledgers: 1,
        accounts: offsets.length + 2,
        initialPostings: 1,
        sharedWallets: 1,
        workerOffsets: concurrency,
        initialWalletMinor: Number(initial),
      },
      scenarioCounts,
      async run(op) {
        try {
          const result = await services.transactions.create(
            spend(op.worker, postingReference(namespace, op), amount),
          );
          if (!result.created) throw new Error('Hot posting unexpectedly replayed');
          effects[op.worker]++;
          return { kind: 'success', committed: 1 };
        } catch (error) {
          if (capacityReject(error)) return { kind: 'expectedReject' };
          throw error;
        }
      },
      async verify(warmup, measurement) {
        const count = warmup.committed + measurement.committed;
        const remaining = initial - BigInt(count) * amount;
        const state = await reconcile(tenantId, async (tx) => {
          const [totals] = await tx.unsafe<
            { postings: number; references: number; balanced: number }[]
          >(`
            select count(*)::int as postings, count(distinct reference)::int as references,
              count(*) filter (where entries.count = 2 and entries.net = 0)::int as balanced
            from transactions t left join lateral (
              select count(*) as count, sum(signed_amount_minor) as net from entries where transaction_id = t.id
            ) entries on true
          `);
          const rows = await tx.unsafe<
            { id: string; posted: string; reserved: string; effects: number }[]
          >(`
            select a.id, a.balance_minor::text as posted, a.reserved_delta_minor::text as reserved,
              count(e.id)::int as effects
            from accounts a left join entries e on e.account_id = a.id group by a.id
          `);
          return { totals, rows: new Map(rows.map((row) => [row.id, row])) };
        });
        const [foreign] = await reconcile(canary, (tx) =>
          tx.unsafe<{ count: number }[]>('select count(*)::int as count from transactions'),
        );
        const walletState = state.rows.get(wallet);
        const depletionRejections =
          warmup.outcomes.expectedReject.samples + measurement.outcomes.expectedReject.samples;
        Object.assign(scenarioCounts, {
          depletionRejections,
          measuredEntries: 2 * measurement.committed,
          warmupEntries: 2 * warmup.committed,
        });
        return {
          posted: measurement.committed > 0 && state.totals?.postings === count + 1,
          references: state.totals?.references === count + 1,
          entries: state.totals?.balanced === count + 1,
          wallet:
            !!walletState &&
            walletState.effects === count + 1 &&
            balanceIs(walletState.posted, walletState.reserved, remaining, 0n),
          funded: state.rows.get(clearing)?.posted === initial.toString(),
          offsets: offsets.every((offset, worker) => {
            const row = state.rows.get(offset);
            return (
              !!row &&
              row.effects === effects[worker] &&
              balanceIs(row.posted, row.reserved, BigInt(effects[worker]) * amount, 0n)
            );
          }),
          depletion: depletionRejections === 0 || remaining < amount,
          tenantIsolation: foreign?.count === 0,
        };
      },
      async cleanup() {
        // Trial teardown owns the database.
      },
    };
  },
} satisfies Scenario;
