# Balance and bounded statement reads

```sh
for scenario in current-balance balance-as-of grant-balance statement-page; do
  bun run benchmark --scenario "$scenario" --smoke --concurrency 4 --pool-size 4 \
    --history 120 --history-layout deep --grant-history deep
done
```

These four scenarios run separately so their rates reflect distinct public API workloads.
Set the history size and grant profile using the [history fixture instructions](history.md).
A spread fixture cycles uniformly through seeded debit accounts. A deep fixture reads one hot
account. Grant balance uses the fixture's single grant-enabled wallet, with the selected lot
distribution. Warmup exercises the same reads as measurement. No cold-cache claim is made.

Current balance times the public account lookup and verifies its current posted projection.
Balance-as-of verifies posted, reserved and available values at the
midpoint of each account's seeded postings. It uses effective timestamps, and a fixed instant
does not create a shared snapshot across calls. Grant balance checks current remaining capacity and can run with only `--grant-history`.
Statement timing covers the first 50-item page in a window of at most 120 posted movements.
Cursor traversal and reconciliation are outside timing. Movement IDs must be unique and their source IDs must match the ordered seeded postings exactly. Verification includes a foreign tenant
control and checks that persisted history counts did not change.
