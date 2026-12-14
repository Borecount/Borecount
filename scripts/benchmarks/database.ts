import { randomBytes } from 'node:crypto';
import { closeSync, openSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {
  createApplicationServices,
  createDbClient,
  type DbClient,
} from '@borecount/postgres-adapter';
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres, { type Sql } from 'postgres';

import { BenchmarkFailure, observeTransactionEntry } from './measurement';

const ownerLabel = 'org.borecount.benchmark';
const projectLabel = 'com.docker.compose.project';
const database = 'borecount_benchmark';
const adminUser = 'benchmark_admin';
const runtimeUser = 'benchmark_runtime';
const projectPattern = /^borecount-bench-[a-f0-9]{24}$/;
const passwordPattern = /^[a-f0-9]{48}$/;
const composeFile = fileURLToPath(new URL('./compose.yml', import.meta.url));

export function guardEnvironment(env: NodeJS.ProcessEnv) {
  if (
    Object.keys(env).some((key) => /^(DATABASE_URL(?:_|$)|PG[A-Z_]+$)/.test(key)) ||
    env.DOCKER_HOST
  ) {
    throw new BenchmarkFailure('databaseOverride');
  }
}

export function checkedPort(ip: string | undefined, port: string | undefined): number {
  const number = Number(port);
  if (
    ip !== '127.0.0.1' ||
    !/^\d+$/.test(port ?? '') ||
    number < 1024 ||
    number > 65535 ||
    number === 5432 ||
    number === 5433
  ) {
    throw new BenchmarkFailure('unsafePort');
  }
  return number;
}

async function docker(args: string[], env = process.env): Promise<string> {
  const command = Bun.spawn(['docker', ...args], { stdout: 'pipe', stderr: 'ignore', env });
  const result = await new Response(command.stdout).text();
  if ((await command.exited) !== 0) throw new BenchmarkFailure('dockerCommand');
  return result.trim();
}

export async function localDocker() {
  const context = await docker(['context', 'show']);
  const host = await docker([
    'context',
    'inspect',
    '--format',
    '{{.Endpoints.docker.Host}}',
    context,
  ]);
  if (!host.startsWith('unix:///') && !host.startsWith('npipe:////./pipe/')) {
    throw new BenchmarkFailure('remoteDocker');
  }
  const run = (args: string[], env?: NodeJS.ProcessEnv) =>
    docker(['--context', context, ...args], env);
  return Object.assign(run, {
    spawn: (args: string[], files: { input?: number; output?: number }) =>
      Bun.spawn(['docker', '--context', context, ...args], {
        stdin: files.input ?? 'ignore',
        stdout: files.output ?? 'ignore',
        stderr: 'ignore',
      }),
  });
}

type Docker = Awaited<ReturnType<typeof localDocker>>;
type DockerCommand = (...args: Parameters<Docker>) => ReturnType<Docker>;

async function finishSnapshotCommand(
  command: ReturnType<Docker['spawn']>,
  signal: AbortSignal,
  errorMessage: string,
) {
  const cancel = () => command.kill('SIGKILL');
  signal.addEventListener('abort', cancel, { once: true });
  try {
    if (signal.aborted) cancel();
    const status = await command.exited;
    signal.throwIfAborted();
    if (status !== 0) throw new Error(errorMessage);
  } finally {
    signal.removeEventListener('abort', cancel);
  }
}

type Container = {
  Id: string;
  Image: string;
  Config: { Labels: Record<string, string> };
  Mounts: { Name: string; Destination: string; Type: string }[];
  NetworkSettings: { Ports: Record<string, { HostIp: string; HostPort: string }[] | null> };
  HostConfig: { Memory: number; NanoCpus: number; CpuQuota: number; CpuPeriod: number };
};

async function ownedContainer(runDocker: DockerCommand, project: string) {
  if (!projectPattern.test(project)) throw new BenchmarkFailure('invalidProject');
  const id = await runDocker([
    'ps',
    '-aq',
    '--filter',
    `label=${projectLabel}=${project}`,
    '--filter',
    'label=com.docker.compose.service=postgres',
  ]);
  if (!id) return undefined;
  if (!/^[a-f0-9]{12,64}$/.test(id)) throw new BenchmarkFailure('ambiguousContainer');
  const [container] = JSON.parse(await runDocker(['container', 'inspect', id])) as [Container];
  const labels = container.Config.Labels;
  const [mount] = container.Mounts;
  const volumeName = `${project}_data`;
  if (
    labels[ownerLabel] !== project ||
    labels[projectLabel] !== project ||
    container.Mounts.length !== 1 ||
    mount?.Type !== 'volume' ||
    mount.Name !== volumeName ||
    mount.Destination !== '/var/lib/postgresql/data'
  ) {
    throw new BenchmarkFailure('containerOwnership');
  }

  return container;
}

async function ownedVolume(runDocker: DockerCommand, project: string) {
  const volumeName = `${project}_data`;
  const matches = await runDocker([
    'volume',
    'ls',
    '-q',
    '--filter',
    `label=${ownerLabel}=${project}`,
  ]);
  if (!matches.split('\n').includes(volumeName)) return undefined;
  const [volume] = JSON.parse(await runDocker(['volume', 'inspect', volumeName])) as [
    {
      Name: string;
      Labels: Record<string, string>;
    },
  ];
  if (
    volume.Name !== volumeName ||
    volume.Labels?.[ownerLabel] !== project ||
    volume.Labels[projectLabel] !== project
  ) {
    throw new BenchmarkFailure('volumeOwnership');
  }
  return volumeName;
}

function target(container: Container, user: string, password: string) {
  const ports = container.NetworkSettings.Ports['5432/tcp'];
  if (ports?.length !== 1 || !passwordPattern.test(password)) {
    throw new BenchmarkFailure('connectionIdentity');
  }
  const port = checkedPort(ports[0].HostIp, ports[0].HostPort);
  return `postgresql://${user}:${password}@127.0.0.1:${port}/${database}`;
}

async function verifyIdentity(sql: Sql, project: string, user: string) {
  const [row] = await sql<
    {
      marker: string | null;
      database: string;
      role: string;
      major: number;
      fsync: string;
      synchronousCommit: string;
      fullPageWrites: string;
      superuser: boolean;
      bypassRls: boolean;
    }[]
  >`
    select current_database() as database, current_user as role,
      current_setting('borecount.benchmark_id', true) as marker,
      current_setting('server_version_num')::int / 10000 as major,
      current_setting('fsync') as fsync, current_setting('synchronous_commit') as "synchronousCommit",
      current_setting('full_page_writes') as "fullPageWrites",
      rolsuper as superuser, rolbypassrls as "bypassRls"
    from pg_roles where rolname = current_user
  `;
  if (
    row?.marker !== project ||
    row.database !== database ||
    row.role !== user ||
    row.major !== 16 ||
    row.fsync !== 'on' ||
    row.synchronousCommit !== 'on' ||
    row.fullPageWrites !== 'on' ||
    (user === runtimeUser && (row.superuser || row.bypassRls))
  ) {
    throw new BenchmarkFailure('databaseIdentity');
  }
  const { marker: _marker, ...verified } = row;
  return verified;
}

const connect = (databaseUrl: string, max: number) =>
  createDbClient({ databaseUrl, max, connectTimeoutSeconds: 2, idleTimeoutSeconds: 20 });

export const newProject = () => `borecount-bench-${randomBytes(12).toString('hex')}`;

export async function cleanup(runDocker: DockerCommand, project: string) {
  const container = await ownedContainer(runDocker, project);
  const volumeName = await ownedVolume(runDocker, project);
  if (!volumeName) throw new BenchmarkFailure('missingVolume');
  // Remove only the two objects whose exact identities and ownership labels were verified.
  if (container) await runDocker(['container', 'rm', '-f', container.Id]);
  await runDocker(['volume', 'rm', volumeName]);
}

async function verifyReady(sql: Sql, project: string, signal: AbortSignal) {
  const deadline = performance.now() + 40_000;
  while (!signal.aborted && performance.now() < deadline) {
    const ready = await sql`select 1`.then(
      () => true,
      () => false,
    );
    if (ready) return verifyIdentity(sql, project, adminUser);
    await Bun.sleep(250);
  }
  throw new BenchmarkFailure('databaseNotReady');
}

export async function provision(
  runDocker: Docker,
  project: string,
  poolSize: number,
  signal: AbortSignal,
) {
  if (!projectPattern.test(project) || signal.aborted) throw new BenchmarkFailure('invalidRequest');
  const password = randomBytes(24).toString('hex');
  await runDocker(
    ['compose', '--env-file', '/dev/null', '-f', composeFile, '-p', project, 'up', '-d'],
    {
      ...process.env,
      BORECOUNT_BENCHMARK_ID: project,
      BORECOUNT_BENCHMARK_PASSWORD: password,
    },
  );
  const container = await ownedContainer(runDocker, project);
  if (!container || !(await ownedVolume(runDocker, project))) {
    throw new BenchmarkFailure('missingResources');
  }
  const admin = postgres(target(container, adminUser, password), {
    max: 1,
    connect_timeout: 2,
    onnotice: () => {},
  });
  let runtime: DbClient | undefined;

  try {
    await verifyReady(admin, project, signal);
    const [existing] = await admin<{ present: boolean }[]>`
      select exists (select from pg_tables where schemaname = 'public') as present
    `;
    if (existing?.present !== false || signal.aborted)
      throw new BenchmarkFailure('databaseNotFresh');

    await migrate(drizzle(admin), {
      migrationsFolder: fileURLToPath(new URL('../../drizzle', import.meta.url)),
    });
    const overlay = await readFile(
      new URL('../../examples/security/least-privilege.sql', import.meta.url),
      'utf8',
    );
    const appPassword = randomBytes(24).toString('hex');
    await admin.begin(async (tx) => {
      await tx.unsafe(overlay);
      // The secret is generated above, restricted to hexadecimal, and never reported.
      await tx.unsafe(
        `create role ${runtimeUser} login password '${appPassword}' in role borecount_runtime`,
      );
    });

    runtime = connect(target(container, runtimeUser, appPassword), poolSize);
    const identity = await verifyIdentity(runtime.sql, project, runtimeUser);
    const [server] = await runtime.sql`
      select current_setting('server_version') as version, row_security_active('transactions') as rls
    `;
    if (server?.rls !== true) throw new BenchmarkFailure('rlsInactive');
    const dockerInfo = JSON.parse(await runDocker(['info', '--format', '{{json .}}']));
    const isolation = {
      image: container.Image,
      engineCpus: Number(dockerInfo.NCPU) || null,
      engineMemoryBytes: Number(dockerInfo.MemTotal) || null,
      containerNanoCpus: container.HostConfig.NanoCpus || null,
      containerCpuQuota: container.HostConfig.CpuQuota || null,
      containerCpuPeriod: container.HostConfig.CpuPeriod || null,
      containerMemoryBytes: container.HostConfig.Memory || null,
    };
    const client = runtime;
    return {
      client,
      services: createApplicationServices({
        ...client,
        runTx: (operation, action) =>
          observeTransactionEntry((callback) => client.runTx(operation, callback), action),
        runTenantTx: (tenantId, operation, action) =>
          observeTransactionEntry(
            (callback) => client.runTenantTx(tenantId, operation, callback),
            action,
          ),
      }),
      identity: { ...identity, version: String(server.version), rls: true },
      isolation,
      createTenant: async (name: string) => {
        const [tenant] = await admin.begin((tx) =>
          tx.unsafe<{ id: string }[]>('insert into tenants (name) values ($1) returning id', [
            name,
          ]),
        );
        if (!tenant) throw new BenchmarkFailure('tenantNotCreated');
        return tenant.id;
      },
      async observeAccountContention<T>(
        tenantId: string,
        accountId: string,
        start: () => Promise<T>,
      ) {
        if (poolSize < 2) throw new BenchmarkFailure('contentionPoolTooSmall');
        let operations: Promise<T> | undefined;
        let overlapped = false;
        try {
          await admin.begin(async (tx) => {
            await tx.unsafe("select set_config('app.tenant_id', $1, true)", [tenantId]);
            const locked = await tx.unsafe(
              'select id from accounts where tenant_id = $1 and id = $2 for update',
              [tenantId, accountId],
            );
            if (locked.length !== 1) throw new BenchmarkFailure('contentionAccountMissing');

            // Hold the wallet lock until both runtime transactions are observed waiting.
            operations = start();
            const deadline = performance.now() + 3000;
            while (!signal.aborted && performance.now() < deadline) {
              await tx.unsafe('select pg_stat_clear_snapshot()');
              const [row] = await tx.unsafe<{ waiting: number }[]>(
                `select count(*)::int as waiting from pg_stat_activity
                 where datname = current_database() and usename = $1
                   and wait_event_type = 'Lock'`,
                [runtimeUser],
              );
              if (row?.waiting === 2) {
                overlapped = true;
                break;
              }
              await Bun.sleep(20);
            }
          });
        } finally {
          // Release the blocking transaction before draining the two runtime calls.
          await operations;
        }
        if (!overlapped || !operations) throw new BenchmarkFailure('contentionNotObserved');
        return operations;
      },
      async drainActivity() {
        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
          return await Promise.race([
            admin<
              {
                state: string | null;
                waitEventType: string | null;
                waitEvent: string | null;
                sessions: number;
              }[]
            >`
              select state, wait_event_type as "waitEventType", wait_event as "waitEvent",
                count(*)::int as sessions
              from pg_stat_activity
              where datname = current_database() and usename = ${runtimeUser}
              group by state, wait_event_type, wait_event
              order by state, wait_event_type, wait_event
            `.then((sessions) => ({ status: 'captured' as const, sessions })),
            new Promise<{ status: 'timedOut' }>((resolve) => {
              timer = setTimeout(() => resolve({ status: 'timedOut' }), 750);
            }),
          ]);
        } catch {
          return { status: 'unavailable' as const };
        } finally {
          clearTimeout(timer);
        }
      },
      countLockWaiters: async () => {
        const [row] = await admin<{ waiting: number }[]>`
          select count(*)::int as waiting from pg_stat_activity
          where datname = current_database() and usename = ${runtimeUser} and wait_event_type = 'Lock'
        `;
        if (!row) throw new BenchmarkFailure('lockSampleUnavailable');
        return row.waiting;
      },
      async verifyHistory<T>(signal: AbortSignal, verify: () => Promise<T>): Promise<T> {
        signal.throwIfAborted();
        const abort = Promise.withResolvers<never>();
        const verification = Promise.resolve().then(verify);
        let stopping: Promise<void> | undefined;
        const stop = async () => {
          let timer: ReturnType<typeof setTimeout> | undefined;
          try {
            await Promise.race([
              // Let the driver roll back the cancelled transaction before pool teardown.
              admin`
                select pg_cancel_backend(pid)
                from pg_stat_activity
                where datname = current_database() and usename = ${runtimeUser}
                  and state = 'active'
              `
                .then(() => verification)
                .catch(() => {}),
              new Promise<void>((resolve) => {
                timer = setTimeout(resolve, 750);
              }),
            ]);
          } finally {
            clearTimeout(timer);
            abort.reject(signal.reason);
          }
        };
        const onAbort = () => {
          stopping = stop();
        };
        signal.addEventListener('abort', onAbort, { once: true });
        try {
          const result = await Promise.race([verification, abort.promise]);
          signal.throwIfAborted();
          return result;
        } catch (error) {
          signal.throwIfAborted();
          throw error;
        } finally {
          signal.removeEventListener('abort', onAbort);
          await stopping;
        }
      },
      async archiveHistory(path: string, signal: AbortSignal) {
        signal.throwIfAborted();
        const output = openSync(path, 'wx', 0o600);
        try {
          const dump = runDocker.spawn(
            ['exec', container.Id, 'pg_dump', '-U', adminUser, '-d', database, '-Fc'],
            { output },
          );
          await finishSnapshotCommand(dump, signal, 'History snapshot dump failed');
        } finally {
          closeSync(output);
        }
      },
      async restoreHistory(path: string, signal: AbortSignal) {
        signal.throwIfAborted();
        // The destination is newly provisioned and passed the identity and RLS checks above.
        const input = openSync(path, 'r');
        try {
          const restore = runDocker.spawn(
            [
              'exec',
              '-i',
              container.Id,
              'pg_restore',
              '-U',
              adminUser,
              '-d',
              database,
              '--clean',
              '--if-exists',
              '--single-transaction',
              '--exit-on-error',
            ],
            { input },
          );
          await finishSnapshotCommand(restore, signal, 'History snapshot restore failed');
          await verifyIdentity(client.sql, project, runtimeUser);
        } finally {
          closeSync(input);
        }
      },
      historyDiskAvailable: async () => {
        const output = await runDocker([
          'exec',
          container.Id,
          'df',
          '-Pk',
          '/var/lib/postgresql/data',
        ]);
        const blocks = Number(output.split('\n').at(-1)?.trim().split(/\s+/)[3]);
        if (!Number.isSafeInteger(blocks) || blocks < 1)
          throw new Error('Cannot verify history disk space');
        return blocks * 1024;
      },
      analyzeHistory: async () => {
        await admin`analyze`;
      },
      historySizes: async () => {
        const tables = await admin<{ table: string; heapBytes: string; indexBytes: string }[]>`
          select relname as "table", pg_table_size(relid)::text as "heapBytes",
            pg_indexes_size(relid)::text as "indexBytes"
          from pg_stat_user_tables where schemaname = 'public' order by relname
        `;
        return Object.fromEntries(
          tables.map((row) => [
            row.table,
            {
              tableBytes: Number(row.heapBytes),
              indexBytes: Number(row.indexBytes),
            },
          ]),
        );
      },
      stats: async () => {
        const [stats] = await admin<{ deadlocks: number; bytes: string }[]>`
          select deadlocks::int as deadlocks, pg_database_size(current_database())::text as bytes
          from pg_stat_database where datname = current_database()
        `;
        if (!stats) throw new BenchmarkFailure('databaseStatsUnavailable');
        return { deadlocks: stats.deadlocks, bytes: Number(stats.bytes) };
      },
      close: (timeout = 5) => Promise.all([client.sql.end({ timeout }), admin.end({ timeout })]),
    };
  } catch (error) {
    await Promise.allSettled([runtime?.sql.end({ timeout: 5 }), admin.end({ timeout: 5 })]);
    throw error;
  }
}

export type BenchmarkDatabase = Awaited<ReturnType<typeof provision>>;
