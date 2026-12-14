import { open } from 'node:fs/promises';
import { arch, cpus, platform, release, totalmem } from 'node:os';
import { cleanup, guardEnvironment, localDocker, newProject, provision } from './database';
import { HistoryFixtureError } from './fixtures/history';
import { acquireHistory } from './fixtures/history-snapshot';
import { sampleLockWaiters } from './lock-samples';
import { classifyUnexpected, DrainTimeout, measureWithDrain } from './measurement';
import { parseOptions } from './options';
import { listScenarios, loadScenario, readTenant, type ScenarioContext } from './scenarios';

function git(args: string[]) {
  const result = Bun.spawnSync(['git', ...args], { stderr: 'ignore' });
  if (result.exitCode !== 0) throw new Error('Git checkout information unavailable');
  return result.stdout.toString().trim();
}

function delta(before: { deadlocks: number }, after: { deadlocks: number }) {
  return {
    deadlocks: after.deadlocks >= before.deadlocks ? after.deadlocks - before.deadlocks : null,
    lockWaitEvents: null,
  };
}

async function main(args: string[]) {
  const { options, cleanup: projectToClean, help } = parseOptions(args);
  if (help) {
    console.log(`Usage: bun run benchmark [options]
--scenario <name>       Default: smoke-posting; available: ${(await listScenarios()).join(', ')}
--concurrency <list>    Default: 1,5,10,25,50,100,200
--duration <seconds>    Default: 60
--warmup <seconds>      Default: 15
--repetitions <count>   Default: 3
--seed <integer>        Default: 1
--pool-size <count>     Default: 20
--output <path>         New JSON file; default: standard output
--smoke                 Defaults to 1 worker, 1s, no warmup, 1 trial, up to 8 operations per phase
--cleanup <project>     Remove one verified benchmark container and its owned volume
--history <postings>    Optional committed fixture, up to 1000000 (default 0)
--history-layout <name> spread (default) or deep
--grant-history <name>   none (default), baseline, deep or wide
--history-snapshot <dir>  Seed once, then restore a verified snapshot for the same profile
--help`);
    return 0;
  }
  guardEnvironment(process.env);
  const docker = await localDocker();
  if (projectToClean) {
    await cleanup(docker, projectToClean);
    console.error('Removed verified benchmark database');
    return 0;
  }

  const scenario = await loadScenario(options.scenario);
  const { output, historySnapshot, ...settings } = options;
  const commit = git(['rev-parse', 'HEAD']);
  const dirty = Boolean(git(['status', '--porcelain']));
  if (historySnapshot && dirty) {
    console.error('Snapshot reuse requires a clean Git checkout.');
    return 1;
  }
  // Reserve the destination before provisioning or running any trial.
  const reportFile = output ? await open(output, 'wx', 0o600) : undefined;
  const controller = new AbortController();
  const stop = () => controller.abort();
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);

  try {
    const host = {
      bun: Bun.version,
      os: platform(),
      osRelease: release(),
      architecture: arch(),
      cpu: cpus()[0]?.model ?? null,
      logicalCpus: cpus().length || null,
      memoryBytes: totalmem(),
      postgresDeployment: 'docker',
      storageType: null,
    };
    const trials = [];
    let passed = true;
    const startedAt = new Date().toISOString();
    for (const concurrency of options.concurrency) {
      for (let repetition = 1; repetition <= options.repetitions; repetition++) {
        if (controller.signal.aborted) break;
        const project = newProject();
        let trial: { concurrency: number; repetition: number; passed: boolean } & Record<
          string,
          unknown
        > = {
          concurrency,
          repetition,
          passed: false,
        };
        let stage = 'database-provisioning';
        let database: Awaited<ReturnType<typeof provision>> | undefined;
        let fixture: Awaited<ReturnType<typeof scenario.setup>> | undefined;
        let verified = false;
        let drainTimedOut = false;

        try {
          database = await provision(docker, project, options.poolSize, controller.signal);
          stage = 'fixture-setup';
          const ready = database;
          const context: ScenarioContext = {
            services: ready.services,
            observeAccountContention: ready.observeAccountContention,
            createTenant: ready.createTenant,
            reconcile: <T>(tenantId: string, query: Parameters<typeof readTenant<T>>[2]) =>
              readTenant(ready, tenantId, query),
            namespace: `${options.seed}-${concurrency}-${repetition}`,
            concurrency,
            seed: options.seed,
            smoke: options.smoke,
          };
          if (options.history || options.grantHistory !== 'none') {
            stage = 'history-seed';
            const available = await ready.historyDiskAvailable().catch(() => {
              throw new HistoryFixtureError('historyDiskPreflight');
            });
            if (available < Math.max(256 * 1024 ** 2, options.history * 8192)) {
              throw new HistoryFixtureError('historyDiskCapacity');
            }
            const started = performance.now();
            const { historyFixture, strategy, snapshotSha256, seedMs } = await acquireHistory(
              ready,
              context,
              options,
              controller.signal,
              commit,
            );
            context.historyFixture = historyFixture;
            trial.history = {
              strategy,
              snapshotSha256,
              seedMs: seedMs ?? (historySnapshot ? undefined : performance.now() - started),
              counts: historyFixture.counts,
              availableBytesBefore: available,
              preparationMs: performance.now() - started,
              initialSizes: await ready.historySizes(),
            };
            stage = 'fixture-setup';
          }
          fixture = await scenario.setup(context);
          stage = 'analyze';
          await ready.analyzeHistory();
          const input = {
            concurrency,
            signal: controller.signal,
            run: fixture.run,
            maxOperations: options.smoke ? 8 * concurrency : undefined,
            stepNames: fixture.stepNames,
          };
          const initialStats = await ready.stats();
          stage = 'measurement';
          const warmup = await measureWithDrain({
            ...input,
            durationMs: fixture.skipWarmup ? 0 : options.warmup * 1000,
            phase: 'warmup',
          });
          Object.assign(trial, {
            dataCounts: fixture.dataCounts,
            postgres: ready.identity,
            container: ready.isolation,
            warmup,
          });
          const before = await ready.stats();
          const cpu = process.cpuUsage();
          const rssBefore = process.memoryUsage.rss();
          const stopSampling = sampleLockWaiters(ready.countLockWaiters);
          const measurement = await measureWithDrain({
            ...input,
            durationMs: options.duration * 1000,
            maxOperations: fixture.measurementLimit ?? input.maxOperations,
            phase: 'measurement',
          }).finally(() => {
            void stopSampling();
          });
          trial.measurement = measurement;
          trial.scenarioCounts = fixture.scenarioCounts;
          const measuredCpu = process.cpuUsage(cpu);
          const rssAfter = process.memoryUsage.rss();
          const lockWaitSamples = await stopSampling();
          const after = await ready.stats();
          stage = 'reconciliation';
          const verification = await fixture.verify(warmup, measurement);
          if (trial.history)
            trial.history = {
              ...(trial.history as object),
              finalSizes: await ready.historySizes(),
            };
          verified =
            Object.values(verification).every(Boolean) &&
            !warmup.outcomes.unexpected.samples &&
            !measurement.outcomes.unexpected.samples &&
            !controller.signal.aborted;
          trial = {
            ...trial,
            verification,
            passed: verified,
            metrics: {
              warmupDatabase: delta(initialStats, before),
              measurementDatabase: delta(before, after),
              databaseBytesBefore: before.bytes,
              databaseBytesAfter: after.bytes,
              lockWaitSamples,
              runnerCpuMicroseconds: measuredCpu,
              runnerRssBytes: { before: rssBefore, after: rssAfter },
            },
          };
          const reservationRate = fixture.scenarioCounts?.committedReservationsPerSecond;
          let throughput = `${measurement.committedPerSecond.toFixed(1)} committed postings/s`;
          if (fixture.readOnly)
            throughput = `${measurement.logicalOperationsPerSecond.toFixed(1)} reads/s`;
          if (reservationRate !== undefined)
            throughput = `${reservationRate.toFixed(1)} committed reservations/s`;
          console.error(
            `${options.scenario} workers=${concurrency} repetition=${repetition}: ${verified ? 'verified' : 'failed'}, ${throughput}`,
          );
        } catch (error) {
          drainTimedOut = error instanceof DrainTimeout;
          if (error instanceof DrainTimeout) {
            stop();
            trial.drainDiagnostics = {
              ...error.diagnostics,
              postgres: await database?.drainActivity(),
            };
          }
          const code = drainTimedOut
            ? 'drainTimeout'
            : controller.signal.aborted
              ? 'interrupted'
              : error instanceof HistoryFixtureError
                ? error.code
                : classifyUnexpected(error);
          trial.failedStage = stage;
          trial.failureCode = code;
          console.error(`Benchmark trial failed during ${stage} (${code})`);
        } finally {
          const failures: string[] = [];
          if (!drainTimedOut)
            await fixture?.cleanup().catch(() => failures.push('fixture-cleanup'));
          await database?.close(drainTimedOut ? 0 : 5).catch(() => failures.push('database-close'));
          await cleanup(docker, project).catch(() => failures.push('database-cleanup'));
          if (failures.length) {
            trial.passed = false;
            trial.cleanupFailures = failures;
            console.error(`Cleanup incomplete for benchmark project ${project}; see --cleanup`);
          }
          trials.push(trial);
          passed &&= trial.passed;
        }
      }
    }

    passed &&= !controller.signal.aborted;
    const report = {
      schemaVersion: 1,
      startedAt,
      commit,
      dirty,
      host,
      settings: { ...settings, historySnapshot: Boolean(historySnapshot) },
      passed,
      interrupted: controller.signal.aborted,
      workload: 'closed-loop',
      throughputMethod: 'completed operations divided by wall time including drain',
      quantileMethod: 'nearest rank from logarithmic upper-bound buckets at 1.05 ratio',
      trials,
    };
    const json = `${JSON.stringify(report, null, 2)}\n`;
    if (reportFile) await reportFile.writeFile(json);
    else process.stdout.write(json);
    return passed ? 0 : 1;
  } finally {
    process.off('SIGINT', stop);
    process.off('SIGTERM', stop);
    await reportFile?.close();
  }
}

if (import.meta.main) {
  try {
    process.exitCode = await main(process.argv.slice(2));
  } catch (error) {
    console.error(`Benchmark could not run (${classifyUnexpected(error)}). See --help.`);
    process.exitCode = 1;
  }
}
