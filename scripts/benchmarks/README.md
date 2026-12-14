# Borecount benchmark harness

From a clean checkout with Bun, Docker Compose v2, and a running local Docker engine:

```sh
bun install --frozen-lockfile
bun run benchmark --help
bun run benchmark --smoke
bun run benchmark --scenario smoke-posting --concurrency 1,5 --output /tmp/borecount-smoke-posting.json
```

The smoke is a correctness check for the runner. It posts balanced entries through the public
transaction service and verifies the committed transactions, entry sums, unique references,
account balances, and tenant isolation. The shared-account fixture is only a harness check.
Use the named workload scenarios for performance measurements. A run exits nonzero after an
unexpected outcome, failed reconciliation, interruption, or failed teardown.

## Database lifecycle

Each trial creates a fresh PostgreSQL 16 Compose project with its own named disposable volume,
random credentials, and a dynamically allocated localhost port. The runner rejects database
overrides and remote Docker contexts. It verifies Compose ownership labels and the exact mount,
checks the port, and validates the server marker, role, database, version, and durability before
migrating. The migrations and checked-in least-privilege overlay run as the setup role. Measured
calls use the public adapter with an explicit pool size as a separate non-superuser runtime
login with RLS enabled. Only tenant provisioning uses setup credentials. Reconciliation uses
read-only runtime transactions with tenant context. The runner uses no shared database reset.

Normal completion, failures, and graceful interrupts close clients and remove the verified
container and volume. If cleanup is interrupted, use the benchmark project identifier from
the error output with `bun run benchmark --cleanup borecount-bench-<id>`. The cleanup command
checks container and volume ownership and removes only those resources. To find the project
after a forced termination such as SIGKILL, list benchmark-labeled resources:

```sh
docker ps -a --filter label=org.borecount.benchmark --format '{{.Names}}'
docker volume ls --filter label=org.borecount.benchmark --format '{{.Name}}'
```

For a volume with no container, remove the `_data` suffix from its name to obtain the project
identifier, then pass that identifier to the guarded `--cleanup` command.

## Measurement and JSON

Full runs default to 1, 5, 10, 25, 50, 100, and 200 closed-loop workers, 15 seconds of warmup,
60 seconds of measurement, three trials, seed 1, and a pool of 20. Override these with
`--concurrency`, `--warmup`, `--duration`, `--repetitions`, `--seed`, and `--pool-size`.
Smoke defaults to one worker, no warmup, one one-second trial, and at most eight operations per worker.

Each worker waits for the current logical operation to complete before starting another. Calls
use real committed service transactions and durations include pool queuing and commit. The
runner stops issuing work at the monotonic deadline or on interruption. The in-flight calls
get up to five seconds to drain. If the limit expires, the runner takes a bounded diagnostic snapshot before closing the
disposable database connections and cancelling outstanding queries. The JSON
`drainDiagnostics` records the phase, active operation count and oldest operation age,
pending transaction entry count and oldest wait, and PostgreSQL session counts by state
and wait event. Transaction entry includes waiting for the pool, starting the transaction
and setting tenant context when applicable. Activity is sampled through the admin connection
and may be unavailable if PostgreSQL does not respond within 750 ms. Throughput uses
actual wall time including drain. Warmup starts from the same fixture as the measured phase, has
separate timings and counters, and its effects are included in reconciliation. Each trial starts
with an equivalent fresh database. There are no automatic retries.

The runner writes versioned JSON to stdout or a new file via `--output`. The console summary goes
to stderr. The runner reserves the output file before starting trials. Failed trials report a
safe failure category without raw exception messages. Schema version 1 records the commit, dirty flag, environment and run settings, plus one
record per trial. Successful trial records contain fixture counts, PostgreSQL and container
settings, warmup and measurement results, verification flags, and metrics. The phases report
logical operations, attempts, retries, committed postings, success rate, throughput, and
latency distributions per outcome and for declared steps. p50/p95/p99 use nearest rank in
fixed-size 1.05-ratio logarithmic buckets, with null for no observations. Deadlock counts are
PostgreSQL statistics deltas and may lag; measurement lock-wait observations sample current
waiters every 250 ms, so they do not count distinct waits. CPU and memory measurements describe
the Bun runner, and the report separately records the Docker engine resources and container
limits. Unavailable properties are null. Reports omit DSNs, credentials and local paths.

A workload module under `scenarios/` exports a default implementation of `Scenario`.
`setup` returns the fixed fixture counts, optional step names, timed `run` operation, `verify`,
and `cleanup`. Scenario code classifies expected rejects explicitly and can emit per-step
latency via `recordStep`. Reconcile warmup and measured effects before cleanup, and keep
fixture setup and verification out of the measured path.
