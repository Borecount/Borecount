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
wait. Each new posting has two entries. Reported scenario counts include measured and warmup
entries, persisted entries, maximum overlapping caller operations, and replay checks outside
timing. The smoke posts and replays one setup reference before timing to prove identical retry
behavior. Reconciliation checks all account effects, transaction and entry totals, distinct
references, balanced postings, the ledger net, and tenant isolation. Warmup effects count only
toward reconciliation.
