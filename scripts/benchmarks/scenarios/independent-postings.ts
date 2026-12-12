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
    const amount = BigInt((seed % 347) + 1);
    const createLedger = async (tenantId: string, name: string) => {
      await services.assets.create({ tenantId, code: currency, scale: 2 });
      return (await services.ledgers.create({ tenantId, name })).id;
    };
    const createPair = async (tenantId: string, ledgerId: string, name: string): Promise<Pair> => {
      const account = (side: AccountSide) =>
        services.accounts.create({
          tenantId,
          ledgerId,
          currency,
          name: `${name} ${side}`,
          side,
          overdraftPolicy: 'DISALLOW',
        });
      const { id: debit } = await account(AccountSide.DEBIT);
      const { id: credit } = await account(AccountSide.CREDIT);
      return { debit, credit, postings: 0 };
    };
    const post = (tenantId: string, ledgerId: string, pair: Pair, reference: string) =>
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

    const ledgerId = await createLedger(tenantId, 'Independent posting pairs');
    const pairs: Pair[] = [];
    for (let worker = 0; worker < concurrency; worker++) {
      pairs.push(await createPair(tenantId, ledgerId, `Worker ${worker}`));
    }
    const canaryLedger = await createLedger(canary, 'Isolation canary');
    const canaryPair = await createPair(canary, canaryLedger, 'Canary');
    const canaryPosting = await post(canary, canaryLedger, canaryPair, `${namespace}-canary`);
    if (!canaryPosting.created) throw new Error('Canary posting was not created');

    let duplicateReplays = 0;
    if (smoke) {
      const pair = pairs[0];
      const reference = `${namespace}-replay-smoke`;
      const first = await post(tenantId, ledgerId, pair, reference);
      const replay = await post(tenantId, ledgerId, pair, reference);
      if (!first.created || replay.created || first.transactionId !== replay.transactionId) {
        throw new Error('Independent posting replay failed');
      }
      duplicateReplays++;
      pair.postings++;
    }

    const initialPostings = smoke ? 1 : 0;
    const callers = {
      warmup: { active: 0, peak: 0 },
      measurement: { active: 0, peak: 0 },
    };
    const scenarioCounts: Record<string, number> = {
      duplicateReplaysOutsideTiming: duplicateReplays,
    };

    return {
      dataCounts: {
        tenants: 2,
        assets: 2,
        ledgers: 2,
        accounts: (pairs.length + 1) * 2,
        canaryPostings: 1,
        exclusivePairs: pairs.length,
        initialPostings,
      },
      scenarioCounts,
      async run(operation) {
        const pair = pairs[operation.worker];
        const phase = callers[operation.phase];
        phase.active++;
        phase.peak = Math.max(phase.peak, phase.active);
        try {
          const { created } = await post(
            tenantId,
            ledgerId,
            pair,
            postingReference(namespace, operation),
          );
          if (!created) throw new Error('Independent posting reference unexpectedly replayed');
          pair.postings++;
          return { kind: 'success', committed: 1 };
        } finally {
          phase.active--;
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
              exact: number;
              entries: number;
              net: string;
            }[]
          >(
            `
            with pairs as (
              select ordinal - 1 as worker, (pair->>'debit')::uuid as debit,
                (pair->>'credit')::uuid as credit
              from jsonb_array_elements($2::jsonb) with ordinality as p(pair, ordinal)
            ), per_posting as (
              select t.id, t.reference, count(e.id)::int as entries,
                coalesce(sum(e.signed_amount_minor), 0) as net,
                count(*) filter (where e.account_id = p.debit and e.signed_amount_minor = $3::bigint) as debits,
                count(*) filter (where e.account_id = p.credit and e.signed_amount_minor = -$3::bigint) as credits
              from transactions t
              left join pairs p on p.worker = case
                when $4::boolean and t.reference = $1 || '-replay-smoke' then 0
                when left(t.reference, length($1) + 1) = $1 || '-'
                  and substr(t.reference, length($1) + 2) ~ '^(warmup|measurement)-w[0-9]{1,3}-[0-9]+$'
                then substring(t.reference from '-w([0-9]{1,3})-[0-9]+$')::int
              end
              left join entries e on e.transaction_id = t.id
              group by t.id
            )
            select count(*)::int as postings, count(distinct reference)::int as references,
              count(*) filter (where entries = 2 and net = 0)::int as balanced,
              count(*) filter (where entries = 2 and debits = 1 and credits = 1)::int as exact,
              coalesce(sum(entries), 0)::int as entries, coalesce(sum(net), 0)::text as net
            from per_posting
          `,
            [namespace, JSON.stringify(pairs), amount.toString(), smoke],
          );
          const rows = await tx.unsafe<AccountRow[]>(`
            select a.id, a.balance_minor::text as balance, count(e.id)::int as entries
            from accounts a left join entries e on e.account_id = a.id group by a.id
          `);
          return { totals, rows };
        });
        const visibility = (viewer: string, foreign: string) =>
          reconcile(viewer, (tx) =>
            tx.unsafe<
              {
                accounts: number;
                postings: number;
                entries: number;
                foreignVisible: boolean;
              }[]
            >(
              `
            select (select count(*)::int from accounts) as accounts,
              (select count(*)::int from transactions) as postings,
              (select count(*)::int from entries) as entries,
              exists (
                select from accounts where tenant_id = $1
                union all select from transactions where tenant_id = $1
                union all select from entries where tenant_id = $1
              ) as "foreignVisible"
          `,
              [foreign],
            ),
          );
        const [workloadView] = await visibility(tenantId, canary);
        const [canaryView] = await visibility(canary, tenantId);
        Object.assign(scenarioCounts, {
          measuredEntries: 2 * measurement.committed,
          warmupEntries: 2 * warmup.committed,
          persistedEntries: persisted.totals?.entries ?? 0,
          warmupMaxInFlightCallers: callers.warmup.peak,
          measurementMaxInFlightCallers: callers.measurement.peak,
        });
        return {
          posted: measurement.committed > 0 && persisted.totals?.postings === expected,
          entryCount: persisted.totals?.entries === 2 * expected,
          uniqueReferences: persisted.totals?.references === expected,
          balancedPostings: persisted.totals?.balanced === expected,
          exactPostingEntries: persisted.totals?.exact === expected,
          trialBalance: persisted.totals?.net === '0',
          accountEffects: checkPairs(pairs, persisted.rows, amount),
          tenantIsolation:
            workloadView?.foreignVisible === false &&
            workloadView.accounts === pairs.length * 2 &&
            workloadView.postings === expected &&
            workloadView.entries === expected * 2 &&
            canaryView?.foreignVisible === false &&
            canaryView.accounts === 2 &&
            canaryView.postings === 1 &&
            canaryView.entries === 2,
          replay: !smoke || duplicateReplays === 1,
          measurementCallerOverlap: !smoke || callers.measurement.peak === concurrency,
        };
      },
      async cleanup() {
        // Trial teardown owns the database.
      },
    };
  },
} satisfies Scenario;
