import { AccountSide } from '@borecount/core';
import type { Scenario } from '../scenarios';

export default {
  async setup({ services, createTenant, reconcile, namespace, seed }) {
    const tenantId = await createTenant(`benchmark-${namespace}`);
    const isolatedTenant = await createTenant(`isolation-${namespace}`);
    const currency = 'USD';
    await services.assets.create({ tenantId, code: currency, scale: 2 });
    const { id: ledgerId } = await services.ledgers.create({
      tenantId,
      name: 'Committed posting smoke',
    });
    const debit = await services.accounts.create({
      tenantId,
      ledgerId,
      currency,
      name: 'Clearing',
      side: AccountSide.DEBIT,
    });
    const credit = await services.accounts.create({
      tenantId,
      ledgerId,
      currency,
      name: 'Wallet',
      side: AccountSide.CREDIT,
    });
    const amount = BigInt((seed % 97) + 1);

    return {
      dataCounts: { tenants: 2, assets: 1, ledgers: 1, accounts: 2, initialPostings: 0 },
      async run({ phase, sequence }) {
        const { created } = await services.transactions.create({
          tenantId,
          ledgerId,
          currency,
          reference: `${namespace}-${phase}-${sequence}`,
          entries: [
            { accountId: debit.id, currency, signedAmountMinor: amount },
            { accountId: credit.id, currency, signedAmountMinor: -amount },
          ],
        });
        if (!created) throw new Error('Fresh posting reference already existed');
        return { kind: 'success', committed: 1 };
      },
      async verify(warmup, measured) {
        const committed = warmup.committed + measured.committed;
        const expected = amount * BigInt(committed);
        const verification = await reconcile(tenantId, async (tx) => {
          const [posting] = await tx.unsafe<
            { count: number; references: number; balanced: number }[]
          >(`
            select count(*)::int as count, count(distinct reference)::int as references,
              count(*) filter (where entries.count = 2 and entries.total = 0)::int as balanced
            from transactions t
            left join lateral (
              select count(*) as count, sum(signed_amount_minor) as total
              from entries where transaction_id = t.id
            ) entries on true
          `);
          const [balance] = await tx.unsafe<{ debit: string; credit: string }[]>(
            `
            select (select balance_minor::text from accounts where id = $1) as debit,
              (select balance_minor::text from accounts where id = $2) as credit
          `,
            [debit.id, credit.id],
          );
          return {
            committedPosting: measured.committed > 0 && posting?.count === committed,
            uniqueReferences: posting?.references === committed,
            balancedEntries: posting?.balanced === committed,
            balances:
              balance?.debit === expected.toString() && balance.credit === (-expected).toString(),
          };
        });
        const [foreign] = await reconcile(isolatedTenant, (tx) =>
          tx.unsafe<{ count: number }[]>('select count(*)::int as count from transactions'),
        );
        return { ...verification, tenantIsolation: foreign?.count === 0 };
      },
      async cleanup() {
        // The runner removes the entire isolated database after each trial.
      },
    };
  },
} satisfies Scenario;
