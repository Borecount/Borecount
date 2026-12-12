# Grant-aware request lifecycle

```sh
bun run benchmark --scenario grant-reservations --smoke --concurrency 4 --pool-size 4
bun run benchmark --scenario grant-reservations --output /tmp/borecount-grant-lifecycle.json
```

Each worker has an independent grant-enabled wallet, funding account, usage account, and one
non-expiring grant. Fixture issuance is outside the measurement. Per phase, seed and sequence
alternate between reserve 20 → capture 12 → release 8 and reserve 20 → release all 20. Both routes
are intentional workload outcomes. Each successful capture creates one committed posting.
Reserve and release calls have separate step histograms, alongside the end-to-end logical
request rate. Unexpected errors fail the run. A capture completed before a later step fails
still counts as committed and the logical request is marked partial. No step retries automatically.

Reconciliation covers every hold, posting count, balanced entries, balances, grant allocation,
consumption and release lineage. Each run records the fixture grant distribution and database size.
The extra smoke fixture competes for bounded capacity during capture and repeats the identical
capture after void; neither its issuance nor its capture is part of the measured workload.

The smoke requires a pool of at least two connections. It holds a fixture wallet lock until
PostgreSQL reports that both runtime transactions are waiting, then releases the lock and
checks the outcomes. This probe runs outside timing.
