import { AccountSide } from '@borecount/core';
import type { Options } from '../options';
import type { ScenarioContext } from '../scenarios';

export function historyWorker(index: number, pairs: number) {
  return index % pairs;
}

export async function seedHistory(
  { services, createTenant, reconcile, namespace, seed }: ScenarioContext,
  {
    history,
    historyLayout,
    grantHistory,
  }: Pick<Options, 'history' | 'historyLayout' | 'grantHistory'>,
  signal: AbortSignal,
) {
  const tenantId = await createTenant(`history-${namespace}`);
  const canary = await createTenant(`history-canary-${namespace}`);
  const currency = 'USD';
  await services.assets.create({ tenantId, code: currency, scale: 2 });
  const { id: ledgerId } = await services.ledgers.create({ tenantId, name: 'Benchmark history' });
  const makeAccount = (name: string, side: AccountSide, grantEnabled = false) =>
    services.accounts.create({
      tenantId,
      ledgerId,
      currency,
      name,
      side,
      grantEnabled,
      overdraftPolicy: 'DISALLOW',
    });
  const pairs = [];
  const pairCount = historyLayout === 'spread' ? Math.min(32, history) : Math.min(1, history);
  for (let pair = 0; pair < pairCount; pair++) {
    pairs.push({
      debit: (await makeAccount(`History debit ${pair}`, AccountSide.DEBIT)).id,
      credit: (await makeAccount(`History credit ${pair}`, AccountSide.CREDIT)).id,
      count: 0,
    });
  }
  const post = (reference: string, debit: string, credit: string, amount: bigint, index: number) =>
    services.transactions.create({
      tenantId,
      ledgerId,
      reference,
      currency,
      effectiveAt: new Date(Date.UTC(2024, 0, 1) + index * 1000),
      entries: [
        { accountId: debit, currency, signedAmountMinor: amount },
        { accountId: credit, currency, signedAmountMinor: -amount },
      ],
    });
  const amount = BigInt((seed % 347) + 1);
  // One committed operation at a time keeps memory independent of fixture size.
  for (let index = 0; index < history; index++) {
    signal.throwIfAborted();
    const pair = pairs[historyWorker(index, pairCount)];
    if (!(await post(`history-${index}`, pair.debit, pair.credit, amount, index)).created) {
      throw new Error('History reference unexpectedly replayed');
    }
    pair.count++;
  }
  let lots = 0;
  let consumed = 0;
  let grantWalletId: string | undefined;
  if (grantHistory !== 'none') {
    const wallet = await makeAccount('History grant wallet', AccountSide.CREDIT, true);
    grantWalletId = wallet.id;
    const funding = await makeAccount('History grant funding', AccountSide.DEBIT);
    const usage = await makeAccount('History grant usage', AccountSide.CREDIT);
    lots = grantHistory === 'wide' ? 32 : 1;
    for (let index = 0; index < lots; index++) {
      signal.throwIfAborted();
      await services.creditGrants.create({
        tenantId,
        ledgerId,
        accountId: wallet.id,
        fundingAccountId: funding.id,
        amountMinor: 100n,
        reference: `history-grant-${index}`,
      });
    }
    if (grantHistory === 'deep') {
      for (let index = 0; index < 32; index++) {
        signal.throwIfAborted();
        await post(`history-consume-${index}`, wallet.id, usage.id, 1n, history + index);
        consumed++;
      }
    }
    const balance = await services.creditGrants.getBalance(tenantId, wallet.id);
    if (balance.remainingMinor !== BigInt(lots * 100 - consumed))
      throw new Error('Grant history does not reconcile');
  }
  const [counts] = await reconcile(tenantId, (tx) =>
    tx.unsafe<
      {
        postings: number;
        entries: number;
        unbalanced: number;
        mismatched: number;
        grants: number;
        versions: number;
        holds: number;
        accounts: number;
      }[]
    >(`
    with posting_totals as (
      select t.id, count(e.id) as entries, sum(e.signed_amount_minor) as net
      from transactions t left join entries e on e.transaction_id = t.id group by t.id
    ), account_totals as (
      select a.id from accounts a left join entries e on e.account_id = a.id
      group by a.id having a.balance_minor <> coalesce(sum(e.signed_amount_minor), 0)
    )
    select (select count(*)::int from posting_totals) as postings,
      (select count(*)::int from entries) as entries,
      (select count(*)::int from posting_totals where entries <> 2 or net <> 0) as unbalanced,
      (select count(*)::int from account_totals) as mismatched,
      (select count(*)::int from credit_grants) as grants,
      (select count(*)::int from credit_grant_capacity_versions) as versions,
      (select count(*)::int from holds) as holds,
      (select count(*)::int from accounts) as accounts
  `),
  );
  const [foreign] = await reconcile(canary, (tx) =>
    tx.unsafe<{ visible: boolean }[]>(
      'select exists (select from transactions union all select from accounts union all select from credit_grants) as visible',
    ),
  );
  const expectedPostings = history + lots + consumed;
  if (
    counts?.postings !== expectedPostings ||
    counts.entries !== 2 * expectedPostings ||
    counts.unbalanced !== 0 ||
    counts.mismatched !== 0 ||
    counts.grants !== lots ||
    counts.versions !== lots + consumed ||
    counts.holds !== 0 ||
    foreign?.visible !== false
  ) {
    throw new Error('History fixture failed reconciliation');
  }
  return {
    counts: { ...counts, historicalPostings: history, accountPairs: pairCount, tenants: 2 },
    tenantId,
    canary,
    ledgerId,
    pairs,
    amount,
    grantWalletId,
    grantRemaining: BigInt(lots * 100 - consumed),
    firstEffectiveAt: new Date(Date.UTC(2024, 0, 1)),
  };
}
