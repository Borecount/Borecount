# Performance on PostgreSQL 16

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
contains the execution manifest, raw aggregates, and the same-revision statement control. They record source SHAs, image identity,
exact settings, outcomes, retries, lock-wait samples, deadlock deltas, runner CPU and RSS,
database size, and verification for each trial.

## Posting, grant and current balance workloads

Each cell shows median throughput per second, the minimum–maximum range across three
verified repetitions, and median per-run p95 latency in milliseconds. Percentiles use
nearest rank in logarithmic buckets. The per-run histograms and their percentiles do
not represent a pooled percentile. The pool had 20 connections, the seed was 1, and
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
state checks. Each of three strict 1,000-request bursts accepted 100 reservations, rejected
900 for expected insufficient capacity, and released all 100. Separate checks tested identical
reference replays, changed-payload conflicts and tenant isolation. The 25-worker independent
posting repeatability run had a median of 433.9 postings/s, compared with 444.4 in the main
matrix. The raw evidence contains the verified repeats.

## Reproduce

Use the source SHA recorded for each workload in the raw aggregates
and the [benchmark harness guide](../../scripts/benchmarks/README.md).
Start local Docker and install locked dependencies. Clear any database connection
overrides before running the harness. Run measurements serially.

```sh
bun install --frozen-lockfile
bench_output=$(mktemp -d)
snapshots=$(mktemp -d)

for scenario in independent-postings hot-postings grant-reservations; do
  bun run benchmark --scenario "$scenario" --concurrency 1,5,10,25,50,100,200 \
    --pool-size 20 --seed 1 --warmup 15 --duration 60 --repetitions 3 \
    --output "$bench_output/$scenario.json"
done
bun run benchmark --scenario current-balance --history 120 --history-layout deep \
  --concurrency 1,5,10,25,50,100,200 --pool-size 20 --seed 1 --warmup 15 \
  --duration 60 --repetitions 3 --output "$bench_output/current-balance.json"
bun run benchmark --scenario hot-reservation-burst --concurrency 25 --pool-size 20 \
  --seed 1 --duration 60 --repetitions 3 --output "$bench_output/burst.json"
bun run benchmark --scenario independent-postings --concurrency 25 --pool-size 20 \
  --seed 1 --warmup 15 --duration 60 --repetitions 3 --output "$bench_output/repeat.json"

for size in 120 100000 1000000; do
  for scenario in history-postings statement-page; do
    bun run benchmark --scenario "$scenario" --history "$size" --history-layout deep \
      --history-snapshot "$snapshots" --concurrency 25 --pool-size 20 --seed 1 \
      --warmup 15 --duration 60 --repetitions 3 --output "$bench_output/$scenario-$size.json"
  done
  bun run benchmark --scenario history-grants --grant-history deep --history "$size" \
    --history-layout deep --history-snapshot "$snapshots" --concurrency 25 --pool-size 20 \
    --seed 1 --warmup 15 --duration 60 --repetitions 3 --output "$bench_output/grants-$size.json"
done
```

The reproduction commands seed each profile directly. The resulting fixtures have the same
defined posting and grant distribution as the recovered profiles. The benchmark labels profile
and snapshot digest in each report. The optional 10-million case, cold-cache tests, broader
large-history concurrency sweeps and fixed-arrival load were outside this run.
