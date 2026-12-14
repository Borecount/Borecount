import { AsyncLocalStorage } from 'node:async_hooks';
import { isDomainError } from '@borecount/core/errors';

export type Operation = {
  worker: number;
  sequence: number;
  phase: 'warmup' | 'measurement';
  recordStep(name: string, kind: OutcomeKind, elapsedMs: number): void;
};

export type Outcome = {
  committed?: number;
  retries?: number;
} & (
  | { kind: 'success' | 'expectedReject' }
  | { kind: 'unexpected'; cause: unknown; partial?: boolean }
);

type OutcomeKind = Outcome['kind'];

const makeHistograms = () => ({
  success: new Latencies(),
  expectedReject: new Latencies(),
  unexpected: new Latencies(),
});

const ratio = 1.05;
const lastBucket = 600;

// Buckets are upper bounds in microseconds. The last bucket is an overflow bucket.
export class Latencies {
  private readonly counts = new Float64Array(lastBucket + 1);
  private samples = 0;
  private maximum = 0;

  record(ms: number) {
    const us = Math.max(1, ms * 1_000);
    const bucket = Math.min(lastBucket, Math.ceil(Math.log(us) / Math.log(ratio)));
    this.counts[bucket] += 1;
    this.samples += 1;
    this.maximum = Math.max(this.maximum, ms);
  }

  private quantile(p: number) {
    if (this.samples === 0) return null;
    const rank = Math.ceil(p * this.samples);
    let cumulative = 0;
    for (const [index, count] of this.counts.entries()) {
      cumulative += count;
      if (cumulative >= rank) return Math.min(this.maximum, ratio ** index / 1_000);
    }
    return this.maximum;
  }

  summarize() {
    return {
      samples: this.samples,
      p50Ms: this.quantile(0.5),
      p95Ms: this.quantile(0.95),
      p99Ms: this.quantile(0.99),
    };
  }
}

export class BenchmarkFailure extends Error {
  constructor(
    readonly category:
      | 'databaseOverride'
      | 'unsafePort'
      | 'dockerCommand'
      | 'remoteDocker'
      | 'invalidProject'
      | 'ambiguousContainer'
      | 'containerOwnership'
      | 'volumeOwnership'
      | 'connectionIdentity'
      | 'databaseIdentity'
      | 'missingVolume'
      | 'databaseNotReady'
      | 'invalidRequest'
      | 'missingResources'
      | 'databaseNotFresh'
      | 'rlsInactive'
      | 'tenantNotCreated'
      | 'contentionPoolTooSmall'
      | 'contentionAccountMissing'
      | 'contentionNotObserved'
      | 'lockSampleUnavailable'
      | 'databaseStatsUnavailable',
  ) {
    super(category);
  }
}

export function classifyUnexpected(error: unknown) {
  if (error instanceof BenchmarkFailure) return error.category;
  let cause = error;
  for (let depth = 0; depth < 8 && cause && typeof cause === 'object'; depth++) {
    switch ('code' in cause ? cause.code : undefined) {
      case '40P01':
        return 'deadlock';
      case '40001':
        return 'serialization';
      case '57014':
        return 'databaseTimeout';
      case 'CONNECT_TIMEOUT':
      case 'CONNECTION_ENDED':
      case 'CONNECTION_CLOSED':
      case 'ECONNRESET':
      case 'ECONNREFUSED':
        return 'connection';
      case 'EEXIST':
        return 'fileExists';
      case 'EACCES':
      case 'EPERM':
      case 'EROFS':
        return 'accessDenied';
      case 'ENOENT':
      case 'ENOTDIR':
        return 'pathNotFound';
      case 'ENOSPC':
        return 'diskFull';
    }
    cause = 'cause' in cause ? cause.cause : undefined;
  }
  return isDomainError(error) ? 'domain' : 'unexpected';
}

type PendingOperation = {
  startedAt: number;
  transactionEntries?: Set<{ startedAt: number }>;
};

const currentOperation = new AsyncLocalStorage<PendingOperation>();

// Until the transaction callback starts, pool acquisition and transaction setup are inseparable.
export async function observeTransactionEntry<T, Tx>(
  begin: (action: (tx: Tx) => Promise<T>) => Promise<T>,
  action: (tx: Tx) => Promise<T>,
): Promise<T> {
  const operation = currentOperation.getStore();
  if (!operation) return begin(action);
  operation.transactionEntries ??= new Set();
  const entries = operation.transactionEntries;
  const entry = { startedAt: performance.now() };
  entries.add(entry);
  try {
    return await begin((tx) => {
      entries.delete(entry);
      return action(tx);
    });
  } finally {
    entries.delete(entry);
  }
}

export class DrainTimeout extends Error {
  constructor(
    readonly diagnostics: {
      phase: Operation['phase'];
      inFlight: number;
      oldestOperationMs: number | null;
      pendingTransactionEntry: number;
      oldestTransactionEntryMs: number | null;
    },
  ) {
    super('Benchmark drain deadline exceeded');
  }
}

export async function measureWithDrain(input: Parameters<typeof measure>[0], graceMs = 5_000) {
  let timer: ReturnType<typeof setTimeout>;
  const deadline = performance.now() + input.durationMs + graceMs;
  const timeout = Promise.withResolvers<never>();
  const pending = new Map<number, PendingOperation>();
  const expire = () => {
    const now = performance.now();
    const operations = [...pending.values()];
    const entering = operations.flatMap(({ transactionEntries }) =>
      transactionEntries ? Array.from(transactionEntries, ({ startedAt }) => now - startedAt) : [],
    );
    timeout.reject(
      new DrainTimeout({
        phase: input.phase,
        inFlight: operations.length,
        oldestOperationMs: operations.length
          ? Math.max(...operations.map(({ startedAt }) => now - startedAt))
          : null,
        pendingTransactionEntry: entering.length,
        oldestTransactionEntryMs: entering.length ? Math.max(...entering) : null,
      }),
    );
  };
  const stop = () => {
    clearTimeout(timer);
    timer = setTimeout(expire, Math.min(graceMs, Math.max(0, deadline - performance.now())));
  };
  timer = setTimeout(expire, input.durationMs + graceMs);
  input.signal.addEventListener('abort', stop, { once: true });
  try {
    return await Promise.race([
      measure({
        ...input,
        async run(operation) {
          const state = { startedAt: performance.now() };
          pending.set(operation.worker, state);
          try {
            return await currentOperation.run(state, () => input.run(operation));
          } finally {
            pending.delete(operation.worker);
          }
        },
      }),
      timeout.promise,
    ]);
  } finally {
    clearTimeout(timer);
    input.signal.removeEventListener('abort', stop);
  }
}

export async function measure({
  concurrency,
  durationMs,
  maxOperations = Infinity,
  phase,
  signal,
  run,
  stepNames = [],
  now = () => performance.now(),
}: {
  concurrency: number;
  durationMs: number;
  maxOperations?: number;
  phase: Operation['phase'];
  signal: AbortSignal;
  run: (operation: Operation) => Promise<Outcome>;
  stepNames?: readonly string[];
  now?: () => number;
}) {
  const histogram = makeHistograms();
  const steps = new Map(stepNames.map((name) => [name, makeHistograms()]));
  const recordStep: Operation['recordStep'] = (name, kind, elapsedMs) => {
    const step = steps.get(name);
    if (!step || !Number.isFinite(elapsedMs) || elapsedMs < 0) {
      throw new Error('Invalid benchmark step observation');
    }
    step[kind].record(elapsedMs);
  };
  const errorCounts: Record<string, number> = {};
  let sequence = 0;
  let committed = 0;
  let retries = 0;
  let partialOperations = 0;
  const recordError = (error: unknown) => {
    const kind = classifyUnexpected(error);
    errorCounts[kind] = (errorCounts[kind] ?? 0) + 1;
  };
  const start = now();

  await Promise.all(
    Array.from({ length: concurrency }, async (_, worker) => {
      while (!signal.aborted && sequence < maxOperations) {
        const began = now();
        if (began >= start + durationMs) break;
        try {
          const outcome = await run({ worker, sequence: sequence++, phase, recordStep });
          histogram[outcome.kind].record(now() - began);
          committed += outcome.committed ?? 0;
          retries += outcome.retries ?? 0;
          if (outcome.kind === 'unexpected') {
            recordError(outcome.cause);
            if (outcome.partial) partialOperations++;
          }
        } catch (error) {
          histogram.unexpected.record(now() - began);
          recordError(error);
        }
      }
    }),
  );

  const wallMs = now() - start;
  const success = histogram.success.summarize();
  const expectedReject = histogram.expectedReject.summarize();
  const unexpected = histogram.unexpected.summarize();
  return {
    wallMs,
    attempts: sequence + retries,
    logicalOperations: sequence,
    committed,
    retries,
    partialOperations,
    successRate: sequence ? success.samples / sequence : null,
    logicalOperationsPerSecond: wallMs ? (sequence * 1_000) / wallMs : 0,
    committedPerSecond: wallMs ? (committed * 1_000) / wallMs : 0,
    outcomes: { success, expectedReject, unexpected },
    unexpectedByKind: errorCounts,
    steps: Object.fromEntries(
      [...steps].map(([name, step]) => [
        name,
        {
          success: step.success.summarize(),
          expectedReject: step.expectedReject.summarize(),
          unexpected: step.unexpected.summarize(),
        },
      ]),
    ),
  };
}

export type PhaseResult = Awaited<ReturnType<typeof measure>>;
