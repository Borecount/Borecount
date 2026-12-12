import { historyPairsMatch } from '../fixtures/history';
import type { Scenario } from '../scenarios';

export default {
  async setup({ historyFixture, services, reconcile, namespace }) {
    if (!historyFixture?.pairs.length)
      throw new Error('Use --history to seed the posting accounts');
    const { tenantId, ledgerId, pairs, amount, counts } = historyFixture;
    const effects = pairs.map((pair) => ({ ...pair }));
    const currency = 'USD';
    return {
      dataCounts: counts,
      async run({ phase, sequence, worker }) {
        const pair = effects[worker % effects.length];
        const posted = await services.transactions.create({
          tenantId,
          ledgerId,
          currency,
          reference: `timed-${namespace}-${phase}-${sequence}`,
          entries: [
            { accountId: pair.debit, currency, signedAmountMinor: amount },
            { accountId: pair.credit, currency, signedAmountMinor: -amount },
          ],
        });
        if (!posted.created) throw new Error('Unexpected posting replay');
        pair.count++;
        return { kind: 'success', committed: 1 };
      },
      async verify(warmup, measurement) {
        const state = await reconcile(tenantId, async (tx) => {
          const rows = await tx.unsafe<{ id: string; balance: string; entries: number }[]>(`
            select a.id, a.balance_minor::text as balance, count(e.id)::int as entries
            from accounts a left join entries e on e.account_id = a.id group by a.id
          `);
          const [totals] = await tx.unsafe<{ postings: number; invalid: number }[]>(`
            select count(*)::int as postings, count(*) filter (where entries <> 2 or net <> 0)::int as invalid
            from (select t.id, count(e.id) as entries, sum(e.signed_amount_minor) as net
              from transactions t left join entries e on e.transaction_id = t.id
              where t.reference like 'timed-%' group by t.id) as posted
          `);
          return { rows, totals };
        });
        return {
          posted:
            measurement.committed > 0 &&
            state.totals?.postings === warmup.committed + measurement.committed,
          balanced: state.totals?.invalid === 0,
          exactAccounts: historyPairsMatch(effects, state.rows, amount),
        };
      },
      async cleanup() {},
    };
  },
} satisfies Scenario;
