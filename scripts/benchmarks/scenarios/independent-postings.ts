import { AccountSide } from '@borecount/core';
import type { Operation } from '../measurement';
import type { Scenario } from '../scenarios';

export function postingReference(
  namespace: string,
  operation: Pick<Operation, 'phase' | 'worker' | 'sequence'>,
) {
  return `${namespace}-${operation.phase}-w${operation.worker}-${operation.sequence}`;
}

type Pair = { debit: string; credit: string; postings: number };
type AccountRow = { id: string; balance: string; entries: number };

export function checkPairs(pairs: Pair[], rows: AccountRow[], amount: bigint) {
  const byId = new Map(rows.map((row) => [row.id, row]));
  return (
    rows.length === pairs.length * 2 &&
    pairs.every(({ debit, credit, postings }) => {
      const expected = BigInt(postings) * amount;
      return (
        byId.get(debit)?.balance === expected.toString() &&
        byId.get(credit)?.balance === (-expected).toString() &&
        byId.get(debit)?.entries === postings &&
        byId.get(credit)?.entries === postings
      );
    })
  );
}

export default {
  async setup({ services, createTenant, reconcile, namespace, concurrency, seed, smoke }) {
    const tenantId = await createTenant(`independent-${namespace}`);
    const canary = await createTenant(`independent-canary-${namespace}`);
    const currency = 'USD';
    await services.assets.create({ tenantId, code: currency, scale: 2 });
    const { id: ledgerId } = await services.ledgers.create({
      tenantId,
      name: 'Independent posting pairs',
    });
    const amount = BigInt((seed % 347) + 1);
    const pairs: Pair[] = [];

    for (let worker = 0; worker < concurrency; worker++) {
      const account = (side: AccountSide) =>
        services.accounts.create({
          tenantId,
          ledgerId,
          currency,
          name: `Worker ${worker} ${side}`,
          side,
          overdraftPolicy: 'DISALLOW',
        });
      const { id: debit } = await account(AccountSide.DEBIT);
      const { id: credit } = await account(AccountSide.CREDIT);
      pairs.push({ debit, credit, postings: 0 });
    }

    const post = (pair: Pair, reference: string) =>
      services.transactions.create({
        tenantId,
        ledgerId,
        currency,
        reference,
        entries: [
          { accountId: pair.debit, currency, signedAmountMinor: amount },
          { accountId: pair.credit, currency, signedAmountMinor: -amount },
        ],
      });

    let duplicateReplays = 0;
    if (smoke) {
      const pair = pairs[0];
      const reference = `${namespace}-replay-smoke`;
      const first = await post(pair, reference);
      const replay = await post(pair, reference);
      if (!first.created || replay.created || first.transactionId !== replay.transactionId) {
        throw new Error('Independent posting replay failed');
      }
      duplicateReplays++;
      pair.postings++;
    }

    const initialPostings = smoke ? 1 : 0;
    let active = 0;
    let maxInFlight = 0;
    const scenarioCounts: Record<string, number> = {
      duplicateReplaysOutsideTiming: duplicateReplays,
    };

    return {
      dataCounts: {
        tenants: 2,
        assets: 1,
        ledgers: 1,
        accounts: pairs.length * 2,
        exclusivePairs: pairs.length,
        initialPostings,
      },
      scenarioCounts,
      async run(operation) {
        const pair = pairs[operation.worker];
        active++;
        maxInFlight = Math.max(maxInFlight, active);
        try {
          const { created } = await post(pair, postingReference(namespace, operation));
          if (!created) throw new Error('Independent posting reference unexpectedly replayed');
          pair.postings++;
          return { kind: 'success', committed: 1 };
        } finally {
          active--;
        }
      },
      async verify(warmup, measurement) {
        const expected = initialPostings + warmup.committed + measurement.committed;
        const persisted = await reconcile(tenantId, async (tx) => {
          const [totals] = await tx.unsafe<
            {
              postings: number;
              references: number;
              balanced: number;
              entries: number;
              net: string;
            }[]
          >(`
            with per_posting as (
              select t.id, t.reference, count(e.id)::int as entries,
                coalesce(sum(e.signed_amount_minor), 0) as net
              from transactions t left join entries e on e.transaction_id = t.id
              group by t.id
            )
            select count(*)::int as postings, count(distinct reference)::int as references,
              count(*) filter (where entries = 2 and net = 0)::int as balanced,
              coalesce(sum(entries), 0)::int as entries, coalesce(sum(net), 0)::text as net
            from per_posting
          `);
          const rows = await tx.unsafe<AccountRow[]>(`
            select a.id, a.balance_minor::text as balance, count(e.id)::int as entries
            from accounts a left join entries e on e.account_id = a.id group by a.id
          `);
          return { totals, rows };
        });
        const [foreign] = await reconcile(canary, (tx) =>
          tx.unsafe<{ count: number }[]>('select count(*)::int as count from transactions'),
        );
        Object.assign(scenarioCounts, {
          measuredEntries: 2 * measurement.committed,
          warmupEntries: 2 * warmup.committed,
          persistedEntries: persisted.totals?.entries ?? 0,
          maxInFlight,
        });
        return {
          posted: measurement.committed > 0 && persisted.totals?.postings === expected,
          entryCount: persisted.totals?.entries === 2 * expected,
          uniqueReferences: persisted.totals?.references === expected,
          balancedPostings: persisted.totals?.balanced === expected,
          trialBalance: persisted.totals?.net === '0',
          accountEffects: checkPairs(pairs, persisted.rows, amount),
          tenantIsolation: foreign?.count === 0,
          replay: !smoke || duplicateReplays === 1,
          concurrency: !smoke || maxInFlight >= Math.min(concurrency, 2),
        };
      },
      async cleanup() {
        // Trial teardown owns the database.
      },
    };
  },
} satisfies Scenario;
