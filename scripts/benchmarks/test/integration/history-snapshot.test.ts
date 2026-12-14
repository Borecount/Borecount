import { expect, test } from 'bun:test';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sql } from 'drizzle-orm';
import {
  type BenchmarkDatabase,
  cleanup,
  guardEnvironment,
  localDocker,
  newProject,
  provision,
} from '../../database';
import { acquireHistory } from '../../fixtures/history-snapshot';
import { DrainTimeout, measureWithDrain } from '../../measurement';
import type { Options } from '../../options';
import { readTenant, type ScenarioContext } from '../../scenarios';

function context(db: BenchmarkDatabase): ScenarioContext {
  return {
    services: db.services,
    reconcile: (tenantId, query) => readTenant(db, tenantId, query),
    createTenant: db.createTenant,
    observeAccountContention: db.observeAccountContention,
    namespace: 'snapshot-integration',
    concurrency: 2,
    seed: 1,
    smoke: true,
  };
}

test('reuses and validates a PostgreSQL snapshot and reports an in-flight database wait', async () => {
  guardEnvironment(process.env);
  const docker = await localDocker();
  const directory = await mkdtemp(join(tmpdir(), 'borecount-history-test-'));
  const signal = new AbortController().signal;
  async function withDatabase(run: (db: BenchmarkDatabase) => Promise<void>) {
    const project = newProject();
    let db: BenchmarkDatabase | undefined;
    try {
      db = await provision(docker, project, 1, signal);
      await run(db);
    } finally {
      try {
        await db?.close(0);
      } finally {
        await cleanup(docker, project);
      }
    }
  }
  const options = {
    scenario: 'statement-page',
    concurrency: [2],
    duration: 1,
    warmup: 0,
    repetitions: 1,
    seed: 1,
    poolSize: 1,
    smoke: true,
    history: 3,
    historyLayout: 'deep',
    grantHistory: 'none',
    historySnapshot: directory,
  } satisfies Options;
  const revision = 'snapshot-test';
  const archive = join(directory, 'snapshot-test-1-3-deep-none', 'history.dump');
  try {
    let digest: string | undefined;
    await withDatabase(async (first) => {
      await withDatabase(async (second) => {
        let creators = 0;
        const bothCreating = Promise.withResolvers<void>();
        const build = (db: BenchmarkDatabase) =>
          acquireHistory(
            {
              ...db,
              async archiveHistory(path, abortSignal) {
                if (++creators === 2) bothCreating.resolve();
                await bothCreating.promise;
                await db.archiveHistory(path, abortSignal);
              },
            },
            context(db),
            options,
            signal,
            revision,
          ).finally(() => bothCreating.resolve());
        const results = await Promise.allSettled([build(first), build(second)]);
        const snapshots = results.map((result) => {
          if (result.status === 'rejected') throw result.reason;
          return result.value;
        });
        expect(creators).toBe(2);
        expect(snapshots.map(({ strategy }) => strategy).sort()).toEqual([
          'seeded-and-restored-verified-snapshot',
          'verified-snapshot-restore',
        ]);
        expect(snapshots[0].historyFixture.counts.historicalPostings).toBe(3);
        expect(snapshots[1].historyFixture.tenantId).toBe(snapshots[0].historyFixture.tenantId);
        digest = snapshots[0].snapshotSha256;
        expect(snapshots[1].snapshotSha256).toBe(digest);
      });
    });
    for (const [verificationStage, profileRevision] of [
      ['initial reconciliation', 'fresh-profile'],
      ['restore reconciliation', revision],
    ]) {
      await withDatabase(async (db) => {
        const abort = new AbortController();
        const reason = new Error(`Cancel active verification at ${verificationStage}`);
        let postingsBeforeVerification: number | undefined;
        const started = Promise.withResolvers<void>();
        const slowContext: ScenarioContext = {
          ...context(db),
          reconcile: (tenantId, query) =>
            readTenant(db, tenantId, async (tx) => {
              const [counts] = await tx.unsafe<{ postings: number }[]>(
                'select count(*)::int as postings from transactions',
              );
              postingsBeforeVerification = counts.postings;
              started.resolve();
              await tx.unsafe('select pg_sleep(30)');
              return query(tx);
            }),
        };
        const result = acquireHistory(
          db,
          slowContext,
          options,
          abort.signal,
          profileRevision,
        ).catch((error: unknown) => error);
        await Promise.race([started.promise, result]);
        const deadline = performance.now() + 2_000;
        let sleeping = false;
        while (!sleeping && performance.now() < deadline) {
          const activity = await db.drainActivity();
          sleeping =
            activity.status === 'captured' &&
            activity.sessions.some(({ waitEvent }) => waitEvent === 'PgSleep');
          if (!sleeping) await Bun.sleep(20);
        }
        const abortAt = performance.now();
        abort.abort(reason);
        expect(await result).toBe(reason);
        expect(sleeping).toBe(true);
        expect(postingsBeforeVerification).toBe(options.history);
        expect(performance.now() - abortAt).toBeLessThan(5_000);
        const activity = await db.drainActivity();
        expect(activity.status).toBe('captured');
        if (activity.status !== 'captured') throw new Error('Expected PostgreSQL activity');
        expect(activity.sessions.every(({ state }) => state === 'idle')).toBe(true);
        expect(await db.client.sql`select 1 as alive`).toMatchObject([{ alive: 1 }]);
      });
    }
    await withDatabase(async (db) => {
      const second = await acquireHistory(db, context(db), options, signal, revision);
      expect(second.strategy).toBe('verified-snapshot-restore');
      expect(second.snapshotSha256).toBe(digest);

      const abort = new AbortController();
      const reason = new Error('Cancel snapshot');
      const restoring = db.restoreHistory(archive, abort.signal);
      abort.abort(reason);
      await expect(restoring).rejects.toBe(reason);

      await writeFile(archive, 'corrupted snapshot');
      await expect(
        acquireHistory(db, context(db), options, signal, revision),
      ).rejects.toMatchObject({
        code: 'historyReconciliation',
      });
    });
    await withDatabase(async (db) => {
      const tenant = await db.createTenant('drain-integration');
      const entry = Promise.withResolvers<void>();
      const run = measureWithDrain({
        phase: 'measurement',
        concurrency: 2,
        durationMs: 200,
        signal,
        async run({ worker }) {
          if (worker === 0) {
            await db.client.runTenantTx(tenant, 'hold a benchmark connection', async (tx) => {
              entry.resolve();
              await tx.execute(sql`select pg_sleep(30)`);
            });
          } else {
            await entry.promise;
            await db.services.accounts.getById(tenant, crypto.randomUUID());
          }
          return { kind: 'success' };
        },
      });
      const failure = await run.catch((error: unknown) => error);
      expect(failure).toBeInstanceOf(DrainTimeout);
      if (!(failure instanceof DrainTimeout)) throw new Error('Expected drain timeout');
      expect(failure.diagnostics).toMatchObject({
        phase: 'measurement',
        inFlight: 2,
        pendingTransactionEntry: 1,
      });
      expect(await db.drainActivity()).toMatchObject({
        status: 'captured',
        sessions: [{ waitEventType: 'Timeout', waitEvent: 'PgSleep', sessions: 1 }],
      });
    });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}, 90_000);
