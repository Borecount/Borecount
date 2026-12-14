import { AccountSide } from '@borecount/core';
import { InvariantViolationError } from '@borecount/core/errors';
import type { Operation } from '../measurement';
import type { Scenario, ScenarioContext } from '../scenarios';

const reserveAmount = 20n;
const captureAmount = 12n;
const capacity = 1_000_000_000n;
const probeCapacity = 30n;
const currency = 'CREDIT';
const steps = ['reserve', 'capture', 'release-remainder', 'release-full'];

type Counts = { holds: number; captured: number };

export function expectedGrant(capacityMinor: bigint, { holds, captured }: Counts) {
  return {
    remaining: capacityMinor - BigInt(captured) * captureAmount,
    consumed: BigInt(captured) * captureAmount,
    released: BigInt(holds) * reserveAmount - BigInt(captured) * captureAmount,
  };
}

export function capturesRequest(seed: number, sequence: number) {
  return (seed + sequence) % 2 === 0;
}

async function timed<T>(op: Operation, name: string, call: () => Promise<T>): Promise<T> {
  const started = performance.now();
  try {
    const value = await call();
    op.recordStep(name, 'success', performance.now() - started);
    return value;
  } catch (error) {
    op.recordStep(name, 'unexpected', performance.now() - started);
    throw error;
  }
}

async function createWallet(
  { services }: ScenarioContext,
  tenantId: string,
  ledgerId: string,
  namespace: string,
  initial: bigint,
) {
  const account = (name: string, side: AccountSide, grantEnabled = false) =>
    services.accounts.create({
      tenantId,
      ledgerId,
      currency,
      name: `${namespace}-${name}`,
      side,
      grantEnabled,
      overdraftPolicy: grantEnabled ? 'DISALLOW' : 'ALLOW',
    });
  const wallet = await account('wallet', AccountSide.CREDIT, true);
  const funding = await account('funding', AccountSide.DEBIT);
  const usage = await account('usage', AccountSide.CREDIT);
  const { grant } = await services.creditGrants.create({
    tenantId,
    ledgerId,
    accountId: wallet.id,
    fundingAccountId: funding.id,
    reference: `${namespace}-issuance`,
    amountMinor: initial,
  });
  return { wallet, funding, usage, grant, initial, holds: 0, captured: 0 };
}

type Wallet = Awaited<ReturnType<typeof createWallet>>;

async function verifyWallet(context: ScenarioContext, tenantId: string, wallet: Wallet) {
  const expected = expectedGrant(wallet.initial, wallet);
  const posted = await context.services.accounts.getById(tenantId, wallet.wallet.id);
  const grant = await context.services.creditGrants.getBalance(tenantId, wallet.wallet.id);
  const [history] = await context.reconcile(tenantId, (tx) =>
    tx.unsafe<
      {
        consumed: string;
        reserved: string;
        accountReserved: string;
        remaining: string;
        released: string;
        allocations: number;
        allocationVersions: number;
        releaseVersions: number;
        consumptionLinks: number;
        verifiedHolds: number;
      }[]
    >(
      `
    with history as (
      select *, lag(reserved_minor) over (order by version) as previously_reserved,
        lag(remaining_minor) over (order by version) as previously_remaining
      from credit_grant_capacity_versions where grant_id = $1
    ), latest as (
      select * from history order by version desc limit 1
    ), valid_holds as materialized (
      select h.id, h.reference, a.id as allocation_id,
        reservation.version as reservation_version, release.version as release_version
      from holds h join hold_entries he on he.hold_id = h.id
      join credit_grant_hold_allocations a on a.hold_entry_id = he.id and a.grant_id = $1
      join history reservation on reservation.source_allocation_id = a.id
      join history release on release.source_hold_id = h.id
      where he.account_id = $2 and a.account_id = $2 and a.amount_minor = 20
        and reservation.reserved_minor - reservation.previously_reserved = 20
        and reservation.remaining_minor = reservation.previously_remaining
        and release.remaining_minor = release.previously_remaining
        and release.previously_reserved - release.reserved_minor =
          case when h.reference like '%-capture' then 8 else 20 end
        and release.version > reservation.version
    ), capture_events as materialized (
      select t.hold_id, t.reference, capture.version
      from history capture
      join entries e on e.id = capture.source_entry_id and e.account_id = $2
      join credit_grant_entries c on c.entry_id = e.id and c.grant_id = $1
      join transactions t on t.id = e.transaction_id
      where t.hold_id is not null and c.kind = 'CONSUMPTION' and c.amount_minor = 12
        and e.signed_amount_minor = 12
        and capture.previously_remaining - capture.remaining_minor = 12
        and capture.previously_reserved - capture.reserved_minor = 12
    ), verified_holds as (
      select h.allocation_id
      from valid_holds h
      left join capture_events capture on capture.hold_id = h.id
        and capture.reference = regexp_replace(h.reference, '-capture$', '-commit')
        and capture.version > h.reservation_version and capture.version < h.release_version
      group by h.allocation_id, h.reference
      having count(capture.version) = case when h.reference like '%-capture' then 1 else 0 end
    )
    select consumed_minor::text as consumed, reserved_minor::text as reserved,
      remaining_minor::text as remaining,
      (select reserved_delta_minor::text from accounts where id = $2) as "accountReserved",
      (select coalesce(sum(previously_reserved - reserved_minor), 0)::text
        from history where source_hold_id is not null) as released,
      (select count(*)::int from credit_grant_hold_allocations a
        join hold_entries he on he.id = a.hold_entry_id
        join holds h on h.id = he.hold_id
        where a.grant_id = $1 and a.amount_minor = 20 and h.state = 'VOIDED') as allocations,
      (select count(*)::int from history where source_allocation_id is not null) as "allocationVersions",
      (select count(*)::int from history where source_hold_id is not null) as "releaseVersions",
      (select count(*)::int from credit_grant_entries where grant_id = $1
        and kind = 'CONSUMPTION' and amount_minor = 12) as "consumptionLinks",
      (select count(*)::int from verified_holds) as "verifiedHolds"
    from latest
  `,
      [wallet.grant.id, wallet.wallet.id],
    ),
  );
  return {
    balances:
      posted.balanceMinor === -expected.remaining &&
      history?.accountReserved === '0' &&
      grant.ledgerBalanceMinor === expected.remaining &&
      grant.remainingMinor === expected.remaining,
    lineage:
      history?.consumed === expected.consumed.toString() &&
      history.remaining === expected.remaining.toString() &&
      history.reserved === '0' &&
      history.released === expected.released.toString() &&
      history.allocations === wallet.holds &&
      history.allocationVersions === wallet.holds &&
      history.releaseVersions === wallet.holds &&
      history.consumptionLinks === wallet.captured &&
      history.verifiedHolds === wallet.holds,
  };
}

export default {
  async setup(context) {
    const {
      services,
      createTenant,
      reconcile,
      namespace,
      concurrency,
      seed,
      smoke,
      observeAccountContention,
    } = context;
    const tenantId = await createTenant(`grants-${namespace}`);
    const canary = await createTenant(`grants-canary-${namespace}`);
    await services.assets.create({ tenantId, code: currency, scale: 0 });
    const { id: ledgerId } = await services.ledgers.create({ tenantId, name: 'Grant lifecycle' });
    const wallets: Wallet[] = [];
    for (let worker = 0; worker < concurrency; worker++) {
      wallets.push(
        await createWallet(context, tenantId, ledgerId, `${namespace}-w${worker}`, capacity),
      );
    }

    const reserve = (wallet: Wallet, reference: string) =>
      services.holds.create({
        tenantId,
        ledgerId,
        reference,
        currency,
        entries: [
          { accountId: wallet.wallet.id, currency, signedAmountMinor: reserveAmount },
          { accountId: wallet.usage.id, currency, signedAmountMinor: -reserveAmount },
        ],
      });
    const capture = (holdId: string, reference: string) =>
      services.holds.commit({ tenantId, holdId, reference, amountMinor: captureAmount });
    const release = (holdId: string) => services.holds.void({ tenantId, holdId });

    let probe: Wallet | undefined;
    if (smoke) {
      probe = await createWallet(context, tenantId, ledgerId, `${namespace}-probe`, probeCapacity);
      const held = await reserve(probe, `${namespace}-probe-capture`);
      const reference = `${namespace}-probe-commit`;
      const probeWallet = probe;
      const [committed, competing] = await observeAccountContention(
        tenantId,
        probeWallet.wallet.id,
        () =>
          Promise.allSettled([
            capture(held.holdId, reference),
            reserve(probeWallet, `${namespace}-probe-competing`),
          ]),
      );
      if (
        !held.created ||
        committed.status !== 'fulfilled' ||
        !committed.value.created ||
        competing.status !== 'rejected' ||
        !(competing.reason instanceof InvariantViolationError) ||
        competing.reason.message !== 'Unable to create hold: insufficient credit grant capacity'
      ) {
        throw new Error('Grant contention probe failed');
      }
      const voided = await release(held.holdId);
      const replay = await capture(held.holdId, reference);
      if (
        !voided.voided ||
        replay.created ||
        replay.transactionId !== committed.value.transactionId ||
        replay.state !== 'VOIDED'
      )
        throw new Error('Grant capture replay failed');
      probe.holds = 1;
      probe.captured = 1;
    }

    const allWallets = probe ? [...wallets, probe] : wallets;
    return {
      dataCounts: {
        tenants: 2,
        assets: 1,
        ledgers: 1,
        accounts: allWallets.length * 3,
        independentWallets: wallets.length,
        grantLots: allWallets.length,
        lotsPerWallet: 1,
        initialCreditsPerTimedWallet: Number(capacity),
        initialPostings: allWallets.length + (probe ? 1 : 0),
      },
      stepNames: steps,
      async run(op) {
        const wallet = wallets[op.worker];
        const shouldCapture = capturesRequest(seed, op.sequence);
        const reference = `${namespace}-${op.phase}-${op.sequence}`;
        let committed = 0;
        let held = false;
        try {
          const hold = await timed(op, 'reserve', async () => {
            const result = await reserve(
              wallet,
              `${reference}-${shouldCapture ? 'capture' : 'release'}`,
            );
            if (result.created) {
              held = true;
              wallet.holds++;
            }
            if (!result.created || result.remainingAmountMinor !== reserveAmount)
              throw new Error('Hold was not created');
            return result;
          });
          if (shouldCapture) {
            await timed(op, 'capture', async () => {
              const result = await capture(hold.holdId, `${reference}-commit`);
              if (result.created) {
                committed++;
                wallet.captured++;
              }
              if (
                !result.created ||
                result.state !== 'HELD' ||
                result.remainingAmountMinor !== reserveAmount - captureAmount
              ) {
                throw new Error('Grant was not partially captured');
              }
            });
          }
          await timed(op, shouldCapture ? 'release-remainder' : 'release-full', async () => {
            if (!(await release(hold.holdId)).voided) throw new Error('Hold was not released');
          });
          return { kind: 'success', committed };
        } catch (cause) {
          return { kind: 'unexpected', cause, committed, partial: held };
        }
      },
      async verify(warmup, measurement) {
        const totals = await reconcile(tenantId, async (tx) => {
          const [holds] = await tx.unsafe<{ count: number; complete: number }[]>(`
            select count(*)::int as count, count(*) filter (
              where h.state = 'VOIDED' and h.remaining_amount_minor = 0 and h.voided_at is not null
              and (select count(*) from transactions where hold_id = h.id)
                = case when h.reference like '%-capture' then 1 else 0 end
            )::int as complete from holds h
          `);
          const [postings] = await tx.unsafe<
            { count: number; references: number; balanced: number }[]
          >(`
            select count(*)::int as count, count(distinct reference)::int as references,
              count(*) filter (where e.count = 2 and e.net = 0)::int as balanced
            from transactions t left join lateral (
              select count(*) as count, sum(signed_amount_minor) as net
              from entries where transaction_id = t.id
            ) e on true
          `);
          return { holds, postings };
        });
        const accounts = [];
        for (const wallet of allWallets)
          accounts.push(await verifyWallet(context, tenantId, wallet));
        const [foreign] = await reconcile(canary, (tx) =>
          tx.unsafe<{ visible: boolean }[]>(
            'select exists (select from holds union all select from transactions) as visible',
          ),
        );
        const expectedHolds = allWallets.reduce((sum, wallet) => sum + wallet.holds, 0);
        const expectedPostings =
          allWallets.length + (probe ? 1 : 0) + warmup.committed + measurement.committed;
        return {
          bothBranches:
            (measurement.steps.capture?.success.samples ?? 0) > 0 &&
            (measurement.steps['release-full']?.success.samples ?? 0) > 0,
          terminalHolds:
            totals.holds?.count === expectedHolds && totals.holds.complete === expectedHolds,
          balancedPostings:
            totals.postings?.count === expectedPostings &&
            totals.postings.references === expectedPostings &&
            totals.postings.balanced === expectedPostings,
          balances: accounts.every((account) => account.balances),
          lineage: accounts.every((account) => account.lineage),
          tenantIsolation: foreign?.visible === false,
          contentionAndRetry: !smoke || Boolean(probe),
        };
      },
      async cleanup() {
        // Trial teardown owns the database.
      },
    };
  },
} satisfies Scenario;
