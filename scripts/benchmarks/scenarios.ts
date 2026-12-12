import { readdir } from 'node:fs/promises';
import type { TransactionSql } from 'postgres';
import type { BenchmarkDatabase } from './database';
import type { seedHistory } from './fixtures/history';
import type { Operation, Outcome, PhaseResult } from './measurement';

export type ScenarioContext = Pick<
  BenchmarkDatabase,
  'services' | 'createTenant' | 'observeAccountContention'
> & {
  reconcile<T>(tenantId: string, query: (tx: TransactionSql) => Promise<T>): Promise<T>;
  namespace: string;
  seed: number;
  concurrency: number;
  smoke: boolean;
  historyFixture?: Awaited<ReturnType<typeof seedHistory>>;
};

type Counts = Record<string, number>;
type Verification = Record<string, boolean>;

export type ScenarioTrial = {
  dataCounts: Counts;
  scenarioCounts?: Counts;
  measurementLimit?: number;
  skipWarmup?: boolean;
  readOnly?: true;
  stepNames?: readonly string[];
  run(operation: Operation): Promise<Outcome>;
  verify(warmup: PhaseResult, measured: PhaseResult): Promise<Verification>;
  cleanup(): Promise<void>;
};

export type Scenario = { setup(context: ScenarioContext): Promise<ScenarioTrial> };

export function readTenant<T>(
  db: BenchmarkDatabase,
  tenantId: string,
  query: (tx: TransactionSql) => Promise<T>,
): Promise<T> {
  return db.client.sql.begin('read only', async (tx) => {
    await tx.unsafe("select set_config('app.tenant_id', $1, true)", [tenantId]);
    return query(tx);
  }) as Promise<T>;
}

const directory = new URL('./scenarios/', import.meta.url);

export async function listScenarios() {
  const files = await readdir(directory, { withFileTypes: true });
  return files
    .filter((entry) => entry.isFile() && /^[a-z][a-z0-9-]*\.ts$/.test(entry.name))
    .map((entry) => entry.name.slice(0, -3))
    .sort();
}

export async function loadScenario(name: string): Promise<Scenario> {
  if (!(await listScenarios()).includes(name)) throw new Error('Unknown benchmark scenario');
  const { default: scenario } = await import(new URL(`${name}.ts`, directory).href);
  if (typeof scenario?.setup !== 'function') throw new Error('Invalid benchmark scenario');
  return scenario;
}
