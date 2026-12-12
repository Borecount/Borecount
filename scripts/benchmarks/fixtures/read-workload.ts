import { isDomainError } from '@borecount/core/errors';
import type { Scenario } from '../scenarios';

type ReadKind = 'current-balance' | 'balance-as-of' | 'grant-balance' | 'statement-page';
const pageSize = 50;
const statementLimit = 120;

export function makeReadScenario(kind: ReadKind): Scenario {
  return {
    async setup({ services, reconcile, historyFixture, seed }) {
      if (!historyFixture || (kind !== 'grant-balance' && !historyFixture.pairs.length)) {
        throw new Error('Read scenarios require --history with at least one posting');
      }
      const {
        tenantId,
        canary,
        pairs,
        firstEffectiveAt,
        grantWalletId,
        grantRemaining,
        amount,
        counts,
      } = historyFixture;
      if (kind === 'grant-balance' && !grantWalletId) {
        throw new Error('Grant balance requires a --grant-history profile');
      }
      const start = firstEffectiveAt.getTime();
      const from = new Date(start - 1000);
      const targets = pairs.map((pair, index) => {
        const half = Math.max(1, Math.ceil(pair.count / 2));
        const count = Math.min(pair.count, statementLimit);
        const asOf = (ordinal: number) =>
          new Date(start + (index + (ordinal - 1) * pairs.length) * 1000);
        return {
          accountId: pair.debit,
          current: BigInt(pair.count) * amount,
          halfAt: asOf(half),
          halfBalance: BigInt(half) * amount,
          statementAt: asOf(count),
          statementCount: count,
        };
      });
      type Target = (typeof targets)[number];

      const balanceAsOf = (target: Target, tenant: string) =>
        services.balances.getAt({
          tenantId: tenant,
          accountId: target.accountId,
          at: target.halfAt,
        });
      const grant = (tenant: string) => {
        if (!grantWalletId) throw new Error('Missing fixture grant wallet');
        return services.creditGrants.getBalance(tenant, grantWalletId);
      };
      const statement = (target: Target, tenant: string, cursor?: string) =>
        services.statements.getAccountStatement({
          tenantId: tenant,
          accountId: target.accountId,
          from,
          asOf: target.statementAt,
          limit: pageSize,
          cursor,
        });

      async function read(target: Target | undefined, tenant: string) {
        if (kind === 'grant-balance') return { kind, result: await grant(tenant) };
        if (!target) throw new Error('Missing fixture posting account');
        switch (kind) {
          case 'current-balance':
            return { kind, result: await services.accounts.getById(tenant, target.accountId) };
          case 'balance-as-of':
            return { kind, result: await balanceAsOf(target, tenant) };
          case 'statement-page':
            return { kind, result: await statement(target, tenant) };
        }
      }

      function correct(value: Awaited<ReturnType<typeof read>>, target: Target | undefined) {
        if (value.kind === 'grant-balance') {
          return (
            value.result.remainingMinor === grantRemaining &&
            value.result.ledgerBalanceMinor === grantRemaining
          );
        }
        if (!target) return false;
        switch (value.kind) {
          case 'current-balance':
            return value.result.balanceMinor === target.current;
          case 'balance-as-of':
            return (
              value.result.postedMinor === target.halfBalance &&
              value.result.reservedDeltaMinor === 0n &&
              value.result.availableMinor === target.halfBalance
            );
          case 'statement-page':
            return (
              value.result.opening.postedMinor === 0n &&
              value.result.closing.postedMinor === BigInt(target.statementCount) * amount &&
              value.result.data.length === Math.min(pageSize, target.statementCount) &&
              Boolean(value.result.nextCursor) === target.statementCount > pageSize
            );
        }
      }

      const persistedCounts = () =>
        reconcile(tenantId, async (tx) => {
          const [row] = await tx.unsafe<
            { postings: number; entries: number; holds: number; versions: number }[]
          >(`
          select (select count(*)::int from transactions) as postings,
            (select count(*)::int from entries) as entries,
            (select count(*)::int from holds) as holds,
            (select count(*)::int from credit_grant_capacity_versions) as versions
        `);
          return row;
        });

      async function checkPages(target: Target) {
        const expected = await reconcile(tenantId, (tx) =>
          tx.unsafe<{ id: string }[]>(
            `
          select t.id from transactions t join entries e on e.transaction_id = t.id
          where e.account_id = $1 and t.effective_at > $2::timestamptz and t.effective_at <= $3::timestamptz
          order by t.effective_at, t.id limit $4
        `,
            [
              target.accountId,
              from.toISOString(),
              target.statementAt.toISOString(),
              statementLimit,
            ],
          ),
        );
        if (expected.length !== target.statementCount) return false;
        const seenMovements = new Set<string>();
        let cursor: string | undefined;
        const seen = new Set<string>();
        let total = 0;
        let delta = 0n;
        for (let index = 0; index < Math.ceil(statementLimit / pageSize); index++) {
          const page = await statement(target, tenantId, cursor);
          for (const [offset, movement] of page.data.entries()) {
            if (
              seenMovements.has(movement.id) ||
              movement.sourceId !== expected[total + offset]?.id
            ) {
              return false;
            }
            seenMovements.add(movement.id);
          }
          total += page.data.length;
          delta += page.data.reduce((sum, row) => sum + row.postedDeltaMinor, 0n);
          if (!page.nextCursor)
            return total === target.statementCount && delta === BigInt(total) * amount;
          if (seen.has(page.nextCursor) || page.data.length !== pageSize) return false;
          seen.add(page.nextCursor);
          cursor = page.nextCursor;
        }
        return false;
      }

      return {
        dataCounts: {
          ...counts,
          targets: kind === 'grant-balance' ? 1 : targets.length,
          statementPageSize: pageSize,
          statementMaxMovements: statementLimit,
        },
        readOnly: true,
        stepNames: [kind],
        async run(op) {
          const target = targets.length
            ? targets[(seed + op.sequence) % targets.length]
            : undefined;
          const started = performance.now();
          let value: Awaited<ReturnType<typeof read>>;
          try {
            value = await read(target, tenantId);
          } catch (error) {
            op.recordStep(kind, 'unexpected', performance.now() - started);
            throw error;
          }
          const elapsed = performance.now() - started;
          const valid = correct(value, target);
          op.recordStep(kind, valid ? 'success' : 'unexpected', elapsed);
          if (!valid) throw new Error('Public read returned unexpected state');
          return { kind: 'success' };
        },
        async verify(_warmup, measurement) {
          const foreign = await read(targets[0], canary).then(
            () => false,
            (error) => isDomainError(error) && /not found/i.test(error.message),
          );
          const row = await persistedCounts();
          let pages = true;
          if (kind === 'statement-page') {
            for (const target of targets) pages &&= await checkPages(target);
          }
          const accountId = kind === 'grant-balance' ? grantWalletId : targets[0]?.accountId;
          if (!accountId) throw new Error('Missing fixture account for projection check');
          const current = await services.accounts.getById(tenantId, accountId);
          const expected = kind === 'grant-balance' ? -grantRemaining : targets[0].current;
          return {
            readResults:
              measurement.outcomes.success.samples > 0 && !measurement.outcomes.unexpected.samples,
            latestPosted: current.balanceMinor === expected,
            tenantIsolation: foreign,
            boundedPages: pages,
            noMutations:
              row?.postings === counts.postings &&
              row.entries === counts.entries &&
              row.holds === counts.holds &&
              row.versions === counts.versions,
          };
        },
        async cleanup() {
          // Trial teardown owns the database.
        },
      };
    },
  };
}
