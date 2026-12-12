# Hot account and bounded reservations

```sh
bun run benchmark --scenario hot-postings --smoke --concurrency 4 --pool-size 4
bun run benchmark --scenario hot-reservation-burst --smoke --concurrency 4 --pool-size 4
bun run benchmark --scenario hot-reservation-burst --concurrency 10 --pool-size 10 --output /tmp/borecount-burst.json
```

Compare `hot-postings` with `independent-postings` using the same seed, worker count, pool,
timing, and repetitions. Both use a two-entry posting with the same seeded amount. The hot
workload starts with one pre-funded CREDIT-normal DISALLOW wallet and spends against distinct
worker offset accounts. The timed path includes committed transaction and pool wait; the
dataset reports the account layout. Depletion rejections, if any, are reported separately.

`hot-reservation-burst` starts bounded workers at a shared barrier with 1000 distinct one-unit
holds and 100 units available. In smoke those counts are 100 and 10. The burst skips warmup and
uses the configured duration as a hard scheduling deadline. An incomplete burst fails the run.
Only the documented overdraft policy violation counts as a capacity rejection. After drain,
the runner verifies exact conservation and effects, voids successful holds, and checks restored
capacity. Untimed checks exercise concurrent identical posting and reservation references,
changed-payload conflicts, and a distinct tenant using the same references.

The reservation burst reports committed reservations and reservations per second separately
from committed ledger postings. The replay checks require a pool of at least two connections
and verify PostgreSQL lock overlap for each pair.
