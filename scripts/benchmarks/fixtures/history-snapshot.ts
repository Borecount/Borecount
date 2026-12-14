import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { BenchmarkDatabase } from '../database';
import type { Options } from '../options';
import type { ScenarioContext } from '../scenarios';
import { HistoryFixtureError, historyPairsMatch, seedHistory } from './history';

type Fixture = Awaited<ReturnType<typeof seedHistory>>;
type Snapshot = Omit<Fixture, 'amount' | 'grantRemaining' | 'firstEffectiveAt'> & {
  amount: string;
  grantRemaining: string;
  firstEffectiveAt: string;
};

async function sha256(path: string, signal: AbortSignal) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path, { signal })) hash.update(chunk);
  return hash.digest('hex');
}

async function verifyRestored(context: ScenarioContext, fixture: Fixture, signal: AbortSignal) {
  signal.throwIfAborted();
  const { counts, tenantId, canary, pairs, amount, grantWalletId, grantRemaining } = fixture;
  const { totals, accounts } = await context.reconcile(tenantId, async (tx) => {
    signal.throwIfAborted();
    const [totals] = await tx.unsafe<Record<string, number>[]>(`
      select (select count(*)::int from transactions) as postings,
        (select count(*)::int from entries) as entries,
        (select count(*)::int from holds) as holds,
        (select count(*)::int from credit_grants) as grants,
        (select count(*)::int from credit_grant_capacity_versions) as versions
    `);
    signal.throwIfAborted();
    const accounts = await tx.unsafe<{ id: string; balance: string; entries: number }[]>(`
      select a.id, a.balance_minor::text as balance, count(e.id)::int as entries
      from accounts a left join entries e on e.account_id = a.id group by a.id
    `);
    return { totals, accounts };
  });
  signal.throwIfAborted();
  const [foreign] = await context.reconcile(canary, (tx) => {
    signal.throwIfAborted();
    return tx.unsafe<{ visible: boolean }[]>(
      'select exists (select from transactions union all select from accounts union all select from credit_grants) as visible',
    );
  });
  signal.throwIfAborted();
  const grant = grantWalletId
    ? await context.services.creditGrants.getBalance(tenantId, grantWalletId)
    : undefined;
  if (
    !totals ||
    Object.entries(totals).some(([key, count]) => counts[key as keyof typeof counts] !== count) ||
    accounts.length !== counts.accounts ||
    !historyPairsMatch(pairs, accounts, amount) ||
    foreign?.visible !== false ||
    (grant &&
      (grant.remainingMinor !== grantRemaining || grant.ledgerBalanceMinor !== grantRemaining))
  ) {
    throw new HistoryFixtureError('historyReconciliation');
  }
}

export async function acquireHistory(
  database: BenchmarkDatabase,
  context: ScenarioContext,
  options: Options,
  signal: AbortSignal,
  commit: string,
) {
  signal.throwIfAborted();
  if (!options.historySnapshot) {
    return {
      historyFixture: await seedHistory(context, options, signal, database.verifyHistory),
      strategy: 'committed-public-services',
      snapshotSha256: undefined,
    };
  }
  await mkdir(options.historySnapshot, { recursive: true, mode: 0o700 });
  const profile = `${commit}-${options.seed}-${options.history}-${options.historyLayout}-${options.grantHistory}`;
  const location = join(options.historySnapshot, profile);
  const manifest = join(location, 'manifest.json');
  const archive = join(location, 'history.dump');

  const verify = (fixture: Fixture) =>
    database.verifyHistory(signal, () => verifyRestored(context, fixture, signal));

  async function restorePublishedSnapshot() {
    const snapshot = JSON.parse(await readFile(manifest, { encoding: 'utf8', signal })) as {
      profile: string;
      sha256: string;
      fixture: Snapshot;
    };
    if (snapshot.profile !== profile || (await sha256(archive, signal)) !== snapshot.sha256) {
      throw new HistoryFixtureError('historyReconciliation');
    }
    signal.throwIfAborted();
    await database.restoreHistory(archive, signal);
    const historyFixture = {
      ...snapshot.fixture,
      amount: BigInt(snapshot.fixture.amount),
      grantRemaining: BigInt(snapshot.fixture.grantRemaining),
      firstEffectiveAt: new Date(snapshot.fixture.firstEffectiveAt),
    };
    await verify(historyFixture);
    return {
      historyFixture,
      strategy: 'verified-snapshot-restore',
      snapshotSha256: snapshot.sha256,
      seedMs: undefined,
    };
  }

  if (await Bun.file(manifest).exists()) return restorePublishedSnapshot();

  const seededAt = performance.now();
  const historyFixture = await seedHistory(context, options, signal, database.verifyHistory);
  const seedMs = performance.now() - seededAt;
  const staging = await mkdtemp(join(options.historySnapshot, '.snapshot-'));
  try {
    const stagedArchive = join(staging, 'history.dump');
    await database.archiveHistory(stagedArchive, signal);
    const digest = await sha256(stagedArchive, signal);
    const fixture: Snapshot = {
      ...historyFixture,
      amount: historyFixture.amount.toString(),
      grantRemaining: historyFixture.grantRemaining.toString(),
      firstEffectiveAt: historyFixture.firstEffectiveAt.toISOString(),
    };
    await writeFile(
      join(staging, 'manifest.json'),
      JSON.stringify({ profile, sha256: digest, fixture }),
      { mode: 0o600 },
    );
    signal.throwIfAborted();
    await database.restoreHistory(stagedArchive, signal);
    await verify(historyFixture);
    try {
      await rename(staging, location);
    } catch (error) {
      if (
        typeof error !== 'object' ||
        error === null ||
        !('code' in error) ||
        (error.code !== 'EEXIST' && error.code !== 'ENOTEMPTY')
      ) {
        throw error;
      }
      return await restorePublishedSnapshot();
    }
    return {
      historyFixture,
      strategy: 'seeded-and-restored-verified-snapshot',
      snapshotSha256: digest,
      seedMs,
    };
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}
