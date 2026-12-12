import type { Scenario } from '../scenarios';

export default {
  async setup({ historyFixture, services, reconcile, namespace }) {
    if (!historyFixture?.grantWalletId || !historyFixture.grantUsageId) {
      throw new Error('Use --grant-history to seed a grant wallet');
    }
    const { tenantId, ledgerId, grantWalletId, grantUsageId, grantRemaining, counts } =
      historyFixture;
    const currency = 'USD';
    const measurements = ['reserve', 'capture', 'release'] as const;
    return {
      dataCounts: counts,
      stepNames: measurements,
      async run({ phase, sequence, recordStep }) {
        const reference = `timed-${namespace}-${phase}-${sequence}`;
        let committed = 0;
        let reserved = false;
        const time = async <T>(name: (typeof measurements)[number], call: () => Promise<T>) => {
          const started = performance.now();
          try {
            const result = await call();
            recordStep(name, 'success', performance.now() - started);
            return result;
          } catch (error) {
            recordStep(name, 'unexpected', performance.now() - started);
            throw error;
          }
        };
        try {
          const hold = await time('reserve', () =>
            services.holds.create({
              tenantId,
              ledgerId,
              currency,
              reference,
              entries: [
                { accountId: grantWalletId, currency, signedAmountMinor: 20n },
                { accountId: grantUsageId, currency, signedAmountMinor: -20n },
              ],
            }),
          );
          if (!hold.created || hold.remainingAmountMinor !== 20n)
            throw new Error('Invalid seeded hold');
          reserved = true;
          const capture = await time('capture', () =>
            services.holds.commit({
              tenantId,
              holdId: hold.holdId,
              amountMinor: 12n,
              reference: `${reference}-capture`,
            }),
          );
          if (capture.created) committed = 1;
          if (!capture.created || capture.remainingAmountMinor !== 8n)
            throw new Error('Invalid seeded capture');
          const released = await time('release', () =>
            services.holds.void({ tenantId, holdId: hold.holdId }),
          );
          if (!released.voided) throw new Error('Seeded hold did not release');
          return { kind: 'success', committed };
        } catch (cause) {
          return { kind: 'unexpected', cause, committed, partial: reserved };
        }
      },
      async verify(warmup, measurement) {
        const captured = warmup.committed + measurement.committed;
        const expected = grantRemaining - BigInt(captured) * 12n;
        const balance = await services.creditGrants.getBalance(tenantId, grantWalletId);
        const [row] = await reconcile(tenantId, (tx) =>
          tx.unsafe<
            {
              terminal: number;
              holds: number;
              balanced: number;
              consumed: string;
              reserved: string;
            }[]
          >(
            `
          with timed as (
            select t.id from transactions t join holds h on h.id = t.hold_id
            where h.reference like 'timed-%'
          ), entries_by_capture as (
            select t.id, count(e.id) as entries, sum(e.signed_amount_minor) as net
            from timed t left join entries e on e.transaction_id = t.id group by t.id
          )
          select (select count(*)::int from holds) as holds,
            (select count(*)::int from holds where state = 'VOIDED' and remaining_amount_minor = 0) as terminal,
            (select count(*)::int from entries_by_capture where entries = 2 and net = 0) as balanced,
            (select coalesce(sum(g.amount_minor),0)::text from credit_grant_entries g
              join entries e on e.id = g.entry_id join timed t on t.id = e.transaction_id
              where g.kind = 'CONSUMPTION') as consumed,
            (select reserved_delta_minor::text from accounts where id = $1) as reserved
        `,
            [grantWalletId],
          ),
        );
        return {
          completed:
            measurement.committed > 0 && row?.holds === captured && row.terminal === captured,
          lineage:
            row?.balanced === captured && row.consumed === (BigInt(captured) * 12n).toString(),
          balances:
            balance.remainingMinor === expected &&
            balance.ledgerBalanceMinor === expected &&
            row?.reserved === '0',
        };
      },
      async cleanup() {},
    };
  },
} satisfies Scenario;
