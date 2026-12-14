# Performance on PostgreSQL 16

Published benchmark harness: [`d1dfc50`](https://github.com/Borecount/Borecount/commit/d1dfc50f542a1ef23cafdadbd606a46f4a77a735).
The archive records the source revision used for each measurement.

Measured December 12–14, 2026 on an Apple M4 Pro with 14 logical CPUs, 24 GiB RAM,
and Darwin 24.6.0 arm64. Docker exposed 14 CPUs and about 8.72 GiB RAM to its Linux VM.
The PostgreSQL container had no explicit CPU or RAM cap. Bun 1.3.9 ran Borecount
core 0.8.0 and postgres-adapter 0.8.1 against PostgreSQL 16.12. The database used
row-level security with a runtime role without superuser or BYPASSRLS. PostgreSQL
enabled fsync, synchronous commit, and full-page writes.

The benchmark invokes public application services directly. Timing includes database pool
wait and commit. It excludes HTTP, authentication, fixture creation, warmup and
post-run verification. Closed-loop workers submit their next request after the prior
request completes. Validate throughput, tail latency, recovery and security with your
own workload and infrastructure. This report establishes no production performance,
availability or compliance guarantee.

The [benchmark evidence archive](https://github.com/Borecount/Borecount/releases/download/postgres-adapter-v0.8.1/borecount-postgresql-16-benchmarks-2026-12-12-to-14-comparison.tar.gz)
contains the execution manifest, per-run aggregates, and the same-revision statement control.
It records source SHAs, image identity, exact settings, outcomes, retries, lock-wait samples,
deadlock deltas, runner CPU and RSS, database size, and verification for each trial.

## Posting, grant and current balance workloads

Each cell shows median throughput per second, the minimum–maximum range across three
verified repetitions, and median per-run p95 latency in milliseconds. Percentiles use
nearest rank in logarithmic buckets. The archive stores per-run percentiles. Readers can
recalculate the table summaries from those values. Recalculating each per-run percentile
or computing a pooled percentile would require the original bucket counts. The pool had 20 connections, the seed was 1, and
each run used 15 seconds of warmup and 60 seconds of measurement plus drain.

Independent postings use a separate account pair per worker. Hot postings share one funded
account with a worker-specific offset account. Grant-backed requests alternate partial
capture plus remainder release and full release. Their throughput counts completed
requests, including those with no posting. Current-balance reads use the public account
lookup over 120 seeded historical postings.

| Workers | Independent postings/s / p95 | Hot postings/s / p95 | Grant requests/s / p95 | Current balance reads/s / p95 |
|---:|---:|---:|---:|---:|
| 1 | 84.7 (81.6–85.0) / 15.7 | 88.8 (78.1–89.1) / 14.9 | 36.7 (36.0–38.1) / 67.8 | 542.9 (512.3–558.9) / 2.6 |
| 5 | 250.4 (202.1–250.9) / 24.3 | 145.1 (144.2–149.6) / 64.6 | 110.4 (110.3–113.0) / 140.9 | 1,446.7 (1,427.9–1,452.3) / 4.9 |
| 10 | 340.5 (322.7–356.6) / 41.6 | 137.1 (136.9–137.4) / 188.9 | 179.6 (176.2–183.0) / 71.2 | 2,053.6 (2,048.7–2,068.3) / 6.5 |
| 25 | 444.4 (443.4–447.1) / 86.5 | 136.2 (130.4–138.9) / 454.5 | 222.7 (198.0–230.4) / 179.9 | 3,128.1 (3,124.4–3,139.5) / 11.1 |
| 50 | 436.5 (426.4–438.3) / 171.3 | 137.7 (135.9–137.9) / 639.5 | 231.1 (214.6–236.4) / 307.6 | 3,131.3 (3,119.8–3,154.4) / 20.0 |
| 100 | 441.1 (434.5–447.3) / 356.1 | 142.2 (138.4–146.2) / 992.1 | 236.7 (235.2–237.1) / 639.5 | 3,111.1 (3,105.7–3,118.1) / 37.7 |
| 200 | 448.9 (443.7–463.5) / 639.5 | 140.7 (137.1–141.3) / 1,696.9 | 240.0 (238.9–243.5) / 1,093.8 | 3,112.6 (3,110.3–3,113.9) / 74.7 |

### Grant request steps

At 25 workers, the median grant request rate was 222.7 requests/s. This table shows
medians of the successful per-run quantiles for individual steps.

| Step | p50 ms | p95 ms | p99 ms |
|---|---:|---:|---:|
| reserve | 48.2 | 71.2 | 78.5 |
| capture | 50.6 | 74.7 | 86.5 |
| release-remainder | 34.2 | 50.6 | 58.6 |
| release-full | 34.2 | 50.6 | 55.8 |

## Effect of history size

Every cell uses 25 workers, a pool of 20, and three verified repetitions from freshly
restored snapshots. History is concentrated on one pair. The grant profile adds one lot
and 32 prior consumptions. The history grant workload always reserves 20, captures 12 and
releases the remaining 8. The bounded statement reads the first 50 movements in an
explicit window capped at 120 movements. Its rate does not describe statement exports.

Cells show median throughput per second, its range, and median per-run p95 in milliseconds.

| Workload and unit | 120 postings | 100,000 postings | 1,000,000 postings |
|---|---:|---:|---:|
| Seeded account writes, postings/s | 122.0 (121.1–124.4) / 526.2 | 124.5 (106.5–126.0) / 526.2 | 114.5 (113.0–121.8) / 552.5 |
| Seeded wallet, requests/s | 42.4 (41.5–42.7) / 857.0 | 42.5 (35.2–42.7) / 857.0 | 23.3 (15.7–31.5) / 3,047.4 |
| Statement first page, reads/s | 1,125.6 (1,120.0–1,126.1) / 26.8 | 1,119.8 (1,116.0–1,121.2) / 28.2 | 1,205.4 (1,173.7–1,210.9) / 25.5 |

The December 14 million-posting statement cell used per-operation drain tracking.
The smaller statement cells use bca65f9. For a comparison across all three history sizes
on bca65f9, use **1,008.2 reads/s (995.4–1,091.0), with a median p95 of 31.1 ms** for the
million-posting cell. The archive contains the three control repetitions.

The million-posting grant trials had a wider range than the smaller fixtures. The measured
rates alone do not identify the cause. The ordinary fixture was fully verified before snapshotting. The grant snapshot was derived from a restored copy.
Both were restored again for each repetition. The 100,000-posting snapshots took about 18.5
minutes each to seed. Fixture preparation time is separate from application latency.

## Correctness and repeatability

All 11 smoke scenarios and all 117 included benchmark repetitions passed their applicable
state checks. Each matrix cell contains all three verified repetitions across the archived
reports for its workload, profile, and worker count. For example, current balance has all
21 repetitions across its seven worker counts. A report's settings describe the schedule
for that invocation. Some archive records include only its exported trials, so count
trials across reports for matrix coverage. The archive does not measure attempt-level
reliability.

Each of three strict 1,000-request bursts accepted 100 reservations, rejected
900 for expected insufficient capacity, and released all 100. Separate checks tested identical
reference replays, changed-payload conflicts and tenant isolation. The 25-worker independent
posting repeatability run had a median of 433.9 postings/s, compared with 444.4 in the main
matrix. The reported counts cover correctness checks on the measured workloads. The tables
characterize latency and throughput under closed-loop load. Fixed-arrival behavior and
long-run tail stability are outside the measured scope.

## Reproduce

Use the full `commit` and `settings` recorded together in each archived report. Reports that
share a scenario may use different revisions or worker counts.

| Measurement group | Source |
|---|---|
| Initial concurrent workload matrix and repeatability checks | Select each report by `commit`. These used `ef79a0a` or `1428a62`. |
| Snapshot history workloads and same-revision statement control | `bca65f9` |
| December 14 million-posting statement workload | Use the `commit` of the December 14 report in `trials.ndjson`. |

Use Bun 1.3.9 and a dedicated local Docker context. Pull the registry index by digest
and select the same Linux arm64 platform as the benchmark. This index digest also
matches the image ID recorded by the benchmark Docker engine.

```sh
set -eu
registry_digest=sha256:97ff59a4e30e08d1c11bdcd9455e7832368c0572b576c9092cde2df4ae5552a3
registry_image="docker.io/library/postgres@$registry_digest"
docker pull --platform linux/arm64 "$registry_image"
test "$(docker image inspect --format '{{.Os}}/{{.Architecture}}' "$registry_image")" = linux/arm64
docker tag "$registry_image" postgres:16-alpine
test "$(docker image inspect --format '{{.Id}}' postgres:16-alpine)" = \
  "$(docker image inspect --format '{{.Id}}' "$registry_image")"
```

The measured registry index selects manifest
`sha256:6b61a2ed1f8931c6a4e76ae7af0e970e5e1d1d4094f14cdd776b6e2b642f3a87`
for Linux arm64. Compare the image identity in the new trial report with the
archive when using the same Docker image store.

In a clean checkout at the selected report's full SHA, install locked dependencies.
Clear database connection overrides and run one report at a time. This Bash example
takes the settings of the December 14 statement report directly from the archive.
For other reports, select by both `commit` and `report`. Add `--smoke` when `settings.smoke`
is true and use `--history-snapshot` when `settings.historySnapshot` is true.

```bash
set -euo pipefail

evidence=/absolute/path/to/trials.ndjson
record=$(jq -sc '
  map(select(.settings.scenario == "statement-page" and
             .settings.history == 1000000 and .startedAt[0:10] == "2026-12-14"))
  | if length == 1 then .[0] else error("Expected one matching report") end
' "$evidence")
test "$(git rev-parse HEAD)" = "$(jq -r '.commit' <<< "$record")"
bun install --frozen-lockfile

bench_output=$(mktemp -d)
snapshots=$(mktemp -d)
args=()
while IFS= read -r arg; do
  args+=("$arg")
done < <(jq -r '.settings | [
  "--scenario", .scenario, "--concurrency", (.concurrency | join(",")),
  "--pool-size", .poolSize, "--seed", .seed, "--warmup", .warmup,
  "--duration", .duration, "--repetitions", .repetitions, "--history", .history,
  "--history-layout", .historyLayout, "--grant-history", .grantHistory
][]' <<< "$record")
if jq -e '.settings.smoke' <<< "$record" >/dev/null; then args+=(--smoke); fi
if jq -e '.settings.historySnapshot' <<< "$record" >/dev/null; then
  args+=(--history-snapshot "$snapshots")
fi
bun run benchmark "${args[@]}" --output "$bench_output/result.json"
```

For the selected report, this command produces the table's median throughput, throughput
range and median p95 from the three per-run aggregates.

```bash
jq '
  [.trials[].measurement.logicalOperationsPerSecond] | sort |
  {medianReadsPerSecond: .[1], minReadsPerSecond: .[0], maxReadsPerSecond: .[2]}
' <<< "$record"
jq '[.trials[].measurement.outcomes.success.p95Ms] | sort | .[1]' <<< "$record"
```

The example seeds a fresh fixture with the recorded posting and grant distribution.
The archived snapshot digest identifies the fixture used in the original runs.
See the [benchmark harness guide](../../scripts/benchmarks/README.md) for database
isolation and scenario details.
