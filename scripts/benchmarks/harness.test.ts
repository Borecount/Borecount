import { describe, expect, test } from 'bun:test';
import { RepositoryError } from '@borecount/core/errors';
import { checkedPort, cleanup, guardEnvironment } from './database';
import {
  classifyUnexpected,
  DrainTimeout,
  Latencies,
  measure,
  measureWithDrain,
  observeTransactionEntry,
} from './measurement';
import { matrix, parseOptions } from './options';
import { listScenarios, loadScenario } from './scenarios';

describe('benchmark CLI and database safety', () => {
  test('selects full and smoke defaults and validates numeric overrides', () => {
    expect(parseOptions([]).options).toMatchObject({
      concurrency: matrix,
      warmup: 15,
      duration: 60,
      repetitions: 3,
      poolSize: 20,
    });
    expect(
      parseOptions(['--smoke', '--concurrency', '1,5', '--pool-size=2']).options,
    ).toMatchObject({
      concurrency: [1, 5],
      warmup: 0,
      duration: 1,
      repetitions: 1,
      poolSize: 2,
    });
    for (const flag of [
      '--duration=0',
      '--concurrency=2,2',
      '--concurrency=201',
      '--seed=1.5',
      '--pool-size=0',
    ]) {
      expect(() => parseOptions([flag])).toThrow();
    }
    expect(() => parseOptions(['--cleanup', 'unknown', '--smoke'])).toThrow();
  });

  test('rejects explicit database overrides and unowned ports or cleanup projects', async () => {
    expect(() => guardEnvironment({ DATABASE_URL: 'untrusted' })).toThrow();
    expect(() => guardEnvironment({ DATABASE_URL_TEST: '' })).toThrow();
    expect(() => guardEnvironment({ PGHOST: 'untrusted' })).toThrow();
    expect(() => guardEnvironment({ DOCKER_HOST: 'ssh://remote' })).toThrow();
    expect(() => checkedPort('0.0.0.0', '32001')).toThrow();
    expect(() => checkedPort('127.0.0.1', '5433')).toThrow();
    expect(checkedPort('127.0.0.1', '32001')).toBe(32001);

    let dockerCalls = 0;
    const runDocker = async () => {
      dockerCalls++;
      return '';
    };
    await expect(cleanup(runDocker, 'luxledger')).rejects.toThrow();
    expect(dockerCalls).toBe(0);
    await expect(cleanup(runDocker, 'borecount-bench-0123456789abcdef01234567')).rejects.toThrow();
    expect(dockerCalls).toBe(2);
  });

  test('loads the checked-in scenario and rejects path traversal', async () => {
    expect(await listScenarios()).toContain('smoke-posting');
    expect((await loadScenario('smoke-posting')).setup).toBeFunction();
    await expect(loadScenario('../database')).rejects.toThrow();
  });
});

describe('benchmark measurement', () => {
  test('reports bounded nearest-rank histogram estimates and no empty percentiles', () => {
    const latencies = new Latencies();
    expect(latencies.summarize()).toEqual({ samples: 0, p50Ms: null, p95Ms: null, p99Ms: null });
    for (let ms = 1; ms <= 100; ms++) latencies.record(ms);
    const { p50Ms, p95Ms, p99Ms, samples } = latencies.summarize();
    expect(samples).toBe(100);
    expect(p50Ms).toBeGreaterThanOrEqual(50);
    expect(p50Ms).toBeLessThan(52.5);
    expect(p95Ms).toBeGreaterThanOrEqual(95);
    expect(p99Ms).toBeGreaterThanOrEqual(99);
  });

  test('stops issuing at deadline, drains in-flight workers, and separates outcomes', async () => {
    const finish = Promise.withResolvers<void>();
    let time = 0;
    const measured = measure({
      concurrency: 3,
      durationMs: 10,
      phase: 'measurement',
      signal: new AbortController().signal,
      now: () => time,
      stepNames: ['post'],
      async run({ sequence, recordStep }) {
        await finish.promise;
        recordStep('post', 'success', time);
        if (sequence === 0) return { kind: 'success', committed: 1, retries: 1 };
        if (sequence === 1) return { kind: 'expectedReject' };
        throw Object.assign(new Error('private data'), { code: '40P01' });
      },
    });
    time = 14;
    finish.resolve();
    expect(await measured).toMatchObject({
      wallMs: 14,
      logicalOperations: 3,
      attempts: 4,
      retries: 1,
      committed: 1,
      outcomes: {
        success: { samples: 1 },
        expectedReject: { samples: 1 },
        unexpected: { samples: 1 },
      },
      unexpectedByKind: { deadlock: 1 },
      steps: { post: { success: { samples: 3 } } },
    });
    expect(classifyUnexpected(new Error('postgres://secret'))).toBe('unexpected');
  });

  test('stops scheduling on abort and keeps an already committed result', async () => {
    const controller = new AbortController();
    const result = await measure({
      concurrency: 2,
      durationMs: 1000,
      phase: 'measurement',
      signal: controller.signal,
      async run() {
        controller.abort();
        return { kind: 'success', committed: 1 };
      },
    });
    expect(result).toMatchObject({ logicalOperations: 1, committed: 1 });
  });
});

test('classifies wrapped driver errors without exposing exception messages', () => {
  const wrapped = (code: string) =>
    new RepositoryError('private', {
      cause: Object.assign(new Error('secret connection information'), { code }),
    });
  expect(classifyUnexpected(wrapped('40P01'))).toBe('deadlock');
  expect(classifyUnexpected(wrapped('ECONNRESET'))).toBe('connection');
  expect(classifyUnexpected(wrapped('unknown'))).toBe('domain');
});

test('bounds a stuck phase on deadline and on abort', async () => {
  const controller = new AbortController();
  const input = {
    concurrency: 1,
    durationMs: 10,
    phase: 'measurement' as const,
    signal: controller.signal,
    run: () => new Promise<never>(() => {}),
  };
  await expect(measureWithDrain(input, 10)).rejects.toBeInstanceOf(DrainTimeout);
  const interrupted = measureWithDrain({ ...input, durationMs: 60_000 }, 10);
  controller.abort();
  await expect(interrupted).rejects.toBeInstanceOf(DrainTimeout);
});

test('captures the phase and pending transaction entry when a worker stalls', async () => {
  const input = {
    concurrency: 2,
    durationMs: 20,
    phase: 'warmup' as const,
    signal: new AbortController().signal,
    run: ({ worker }: { worker: number }) =>
      observeTransactionEntry(
        (action) => (worker === 0 ? new Promise<never>(() => {}) : action(undefined)),
        () => new Promise<never>(() => {}),
      ),
  };
  await expect(measureWithDrain(input, 10)).rejects.toMatchObject({
    diagnostics: {
      phase: 'warmup',
      inFlight: 2,
      oldestOperationMs: expect.any(Number),
      pendingTransactionEntry: 1,
      oldestTransactionEntryMs: expect.any(Number),
    },
  });
});
