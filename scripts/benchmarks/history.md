# Committed history fixtures

```sh
bun run benchmark --scenario independent-postings --smoke --concurrency 4 --pool-size 4 --history 100 --grant-history deep
bun run benchmark --scenario grant-reservations --smoke --concurrency 4 --pool-size 4 --history 100 --history-layout deep --grant-history wide
bun run benchmark --scenario independent-postings --concurrency 10 --pool-size 20 --history 100000 --output /tmp/borecount-history-100k.json
bun run benchmark --scenario grant-reservations --concurrency 10 --pool-size 20 --history 1000000 --output /tmp/borecount-grant-history-1m.json
```

The same options with `--history 0 --grant-history none` provide the empty-history control.
Each trial seeds a fresh equivalent database before the runner starts warmup. The fixture tenant
is separate from the timed write tenant, so this measures writing alongside existing database
history. Spread history distributes balanced postings round-robin across up to 32 pairs.
Deep history concentrates them on one pair for focused historical reads. Grant history is independent
of the ordinary posting count. Deep adds one lot with 32 consumption versions. Wide adds 32 lots
with one issuance each. All operations use committed public calls, so constraints, triggers,
tracked balances and snapshots stay active. No timing includes seeding.

Seeding is sequential and does not keep a transaction list in memory. The runner verifies exact
row counts and independently recomputes posting totals and projected balances before the runner refreshes statistics with
`ANALYZE`. The report includes fixture counts, provisioning disk availability, seeding time, and initial/final table and index sizes. It excludes tenant and account identifiers.
Each trial checks free space on the actual volume with a conservative minimum of 256 MiB or
8 KiB per requested posting, whichever is larger. Use observed bytes and seed times to
plan the next run. The guard allows at most 1M historical postings per trial. 10M is outside
this harness's verified size range. Set the repetition count explicitly when estimating seed time.

## Writes on seeded accounts

Use the following scenarios to measure writes on the fixture itself.

```sh
bun run benchmark --scenario history-postings --smoke --concurrency 4 --pool-size 4 --history 100 --history-layout deep
bun run benchmark --scenario history-grants --smoke --concurrency 4 --pool-size 4 --grant-history deep
```

Compare posting runs at the same concurrency, pool and layout. A one-posting deep run is a
small control for the deep profile. `history-grants` uses the seeded wallet for reserve,
partial capture and release. `baseline` has one fresh lot; `deep` and `wide` start with the
same issued capacity and their respective version or lot distributions. Both scenarios run
`ANALYZE` after setup, as do the benchmark controls.

## Reusing a verified fixture

Pass `--history-snapshot <private-directory>` to seed each profile once through committed
public calls and reuse its snapshot from a clean Git checkout. The profile includes the source commit, seed, posting
count, history layout and grant layout. The runner restores the exact same archive before
each measurement, including the first one, and validates data counts, projected balances,
grant capacity and tenant isolation. Each target is a separate guarded disposable database.
The archive digest and preparation time go into the JSON report. Snapshot directories and
archives are local scratch data and should stay out of version control. Interrupting a run
stops archive hashing, dump and restore commands, or active verification sessions before
the disposable database is removed. If two runners build the same profile concurrently,
the first validated archive wins. The other runner restores that archive and verifies it
in its own database before measuring.
