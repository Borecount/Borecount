import { AccountSide } from '@borecount/core';
import { InvariantViolationError, OverdraftPolicyViolationError } from '@borecount/core/errors';
import type { ScenarioContext } from '../scenarios';

export function capacityReject(error: unknown, walletId: string) {
  return error instanceof OverdraftPolicyViolationError && error.accountId === walletId;
}

export function referenceConflict(error: unknown, command: 'transaction' | 'hold') {
  return (
    error instanceof InvariantViolationError &&
    error.message === `Unable to create ${command}: reference payload mismatch`
  );
}

export function balanceIs(
  posted: string,
  reserved: string,
  expectedPosted: bigint,
  expectedReserved: bigint,
) {
  return (
    posted === (-expectedPosted).toString() &&
    reserved === expectedReserved.toString() &&
    expectedPosted - expectedReserved >= 0n
  );
}

export async function provisionHot(
  { services, createTenant, namespace, concurrency }: ScenarioContext,
  label: string,
  initial: bigint,
) {
  const tenantId = await createTenant(`${label}-${namespace}`);
  const currency = 'USD';
  await services.assets.create({ tenantId, code: currency, scale: 2 });
  const { id: ledgerId } = await services.ledgers.create({ tenantId, name: label });
  const account = (side: AccountSide, name: string) =>
    services.accounts.create({
      tenantId,
      ledgerId,
      currency,
      side,
      name,
      overdraftPolicy: 'DISALLOW',
    });
  const wallet = await account(AccountSide.CREDIT, 'Spending wallet');
  const clearing = await account(AccountSide.DEBIT, 'Funding clearing');
  const offsets: string[] = [];
  for (let worker = 0; worker < concurrency; worker++) {
    offsets.push((await account(AccountSide.CREDIT, `Worker ${worker} offset`)).id);
  }

  const command = (
    reference: string,
    entries: { accountId: string; signedAmountMinor: bigint }[],
  ) => ({
    tenantId,
    ledgerId,
    currency,
    reference,
    entries: entries.map((entry) => ({ ...entry, currency })),
  });
  const funding = await services.transactions.create(
    command(`${namespace}-funding`, [
      { accountId: clearing.id, signedAmountMinor: initial },
      { accountId: wallet.id, signedAmountMinor: -initial },
    ]),
  );
  const spend = (worker: number, reference: string, amount: bigint) =>
    command(reference, [
      { accountId: wallet.id, signedAmountMinor: amount },
      { accountId: offsets[worker], signedAmountMinor: -amount },
    ]);
  return {
    tenantId,
    wallet: wallet.id,
    offsets,
    clearing: clearing.id,
    fundingTransactionId: funding.transactionId,
    spend,
  };
}

export async function concurrentReplays(context: ScenarioContext) {
  const { services, reconcile, namespace } = context;
  const primary = await provisionHot(context, 'replay-primary', 10n);
  const control = await provisionHot(context, 'replay-control', 10n);
  const postingRef = `${namespace}-post-replay`;
  const holdRef = `${namespace}-hold-replay`;
  const posting = primary.spend(0, postingRef, 1n);
  const hold = primary.spend(0, holdRef, 1n);

  const race = async <T>(run: () => Promise<T>) => {
    const results = await context.observeAccountContention(primary.tenantId, primary.wallet, () =>
      Promise.allSettled([run(), run()]),
    );
    return results.map((result) => {
      if (result.status === 'rejected') throw result.reason;
      return result.value;
    });
  };
  const [first, second] = await race(() => services.transactions.create(posting));
  const [reserve, replay] = await race(() => services.holds.create(hold));
  const foreign = await services.transactions.create(control.spend(0, postingRef, 1n));
  const foreignHold = await services.holds.create(control.spend(0, holdRef, 1n));
  const changedPosting = await services.transactions.create(primary.spend(0, postingRef, 2n)).then(
    () => false,
    (error) => referenceConflict(error, 'transaction'),
  );
  const changedHold = await services.holds.create(primary.spend(0, holdRef, 2n)).then(
    () => false,
    (error) => referenceConflict(error, 'hold'),
  );

  const verify = async (tenantId: string, wallet: string) => {
    const [row] = await reconcile(tenantId, (tx) =>
      tx.unsafe<
        {
          posts: number;
          held: number;
          entries: number;
          holdEntries: number;
          posted: string;
          reserved: string;
        }[]
      >(
        `
      select (select count(*)::int from transactions where reference = $1) as posts,
        (select count(*)::int from holds where reference = $2 and state = 'HELD') as held,
        (select count(*)::int from entries e join transactions t on t.id = e.transaction_id
          where t.reference = $1 and abs(e.signed_amount_minor) = 1) as entries,
        (select count(*)::int from hold_entries e join holds h on h.id = e.hold_id
          where h.reference = $2 and abs(e.signed_amount_minor) = 1) as "holdEntries",
        balance_minor::text as posted, reserved_delta_minor::text as reserved
      from accounts where id = $3
    `,
        [postingRef, holdRef, wallet],
      ),
    );
    return (
      row?.posts === 1 &&
      row.held === 1 &&
      row.entries === 2 &&
      row.holdEntries === 2 &&
      balanceIs(row.posted, row.reserved, 9n, 1n)
    );
  };

  const primaryEffects = await verify(primary.tenantId, primary.wallet);
  const controlEffects = await verify(control.tenantId, control.wallet);
  const sharedPosting =
    first.created !== second.created &&
    first.transactionId === second.transactionId &&
    foreign.created &&
    first.transactionId !== foreign.transactionId;
  const sharedHold =
    reserve.created !== replay.created &&
    reserve.holdId === replay.holdId &&
    foreignHold.created &&
    reserve.holdId !== foreignHold.holdId;
  const voided = await Promise.all([
    services.holds.void({ tenantId: primary.tenantId, holdId: reserve.holdId }),
    services.holds.void({ tenantId: control.tenantId, holdId: foreignHold.holdId }),
  ]);
  return {
    samePosting: sharedPosting,
    sameReservation: sharedHold,
    changedPayload: changedPosting && changedHold,
    tenantControls: primaryEffects && controlEffects && voided.every((result) => result.voided),
  };
}
