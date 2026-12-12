# Independent-account posting

```sh
bun run benchmark --scenario independent-postings --smoke --concurrency 4 --pool-size 4
bun run benchmark --scenario independent-postings --output /tmp/borecount-independent.json
```

Each worker owns a debit and credit account in a common tenant, ledger and asset. There is no
shared offset account. Accounts start at zero and disallow overdrafts. Every posting increases
both normal balances, so no startup funding is needed. The seed determines the nonzero integer
amount. Worker, phase, and sequence identify each tenant-scoped reference.

The timed workload measures the public transaction service through commit and includes pool
wait. Each new posting has two entries. Reported counts include measured and warmup entries,
persisted entries, and peak overlapping caller operations for each phase. Smoke requires the
measurement peak to reach the configured worker count. Caller overlap includes
calls queued for a connection and does not measure concurrent PostgreSQL execution. Use a pool
larger than one when exercising overlap with multiple database connections.

The smoke posts and replays one setup reference before timing. Reconciliation checks both account
IDs and signed amounts for each posting against the worker encoded in its reference, plus aggregate
account effects, uniqueness and the ledger net. A separate tenant has its own accounts, posting and
entries. Both tenant contexts must see their own data and none of the other tenant's rows in those
three tables. Warmup effects count only toward reconciliation.
