# Performance and scaling boundaries

This page separates code-derived cost observations from measured results. The audit ran no load
benchmark and publishes no TPS, posting latency, capacity or production SLO. Historical restore
measurements remain in [portable drill evidence](../runbooks/portable-backup-evidence.md) and the
[standalone verification record](../../examples/self-hosted/VERIFICATION.md); they concern synthetic
recovery, not transaction throughput.

| Mechanism | Code-derived implication | Evidence / operational action |
| --- | --- | --- |
| Atomic account projection updates | Writes sharing an account serialize; adding API replicas cannot remove that row bottleneck | [Posting update loop](../../packages/postgres-adapter/src/repositories/transaction-repository.ts#L700); measure lock waits and choose account granularity from accounting semantics |
| Grant account locks then FEFO grant locks | Competing spend/reserve/expire work can queue on shared lots/accounts | [Account locks](../../packages/postgres-adapter/src/repositories/account-mutation-lock.ts), [allocation](../../packages/postgres-adapter/src/repositories/grant-hold-allocation.ts); preserve lock order |
| Bulk transaction keeps locks until commit | Atomicity saves transaction overhead but repeated hot accounts extend lock duration; item order can interact with other batches | HTTP maximum 100, [bulk guidance](../runbooks/backdated-bulk-posting.md); benchmark representative batch shapes |
| Backdated snapshot propagation | O(later snapshots) updates per affected account, increasing write amplification and lock duration | [Snapshot guarantees](../product/snapshot-guarantees.md); measure old effective-date imports and establish host policy |
| Keyset pagination and exact timestamps | Bounded returned pages and deterministic ties avoid offset traversal semantics; arbitrary filter/index combinations still vary in cost | [Cursor helper](../../packages/postgres-adapter/src/paginate-by-cursor.ts), [list SQL](../../packages/postgres-adapter/src/list-where.ts); review EXPLAIN for actual filters |
| Latest grant capacity version | Indexed lookups avoid replaying complete lineage for each hot read; work still scales with grants considered | [Capacity query](../../packages/postgres-adapter/src/repositories/grant-capacity-query.ts), [expiration scan caveat](../runbooks/credit-grant-expiration.md#recovery-and-query-cost) |
| Synchronous reconciliation matcher | Reads whole upload and ledger transaction/entry sets, then compares candidates in memory; result/history pagination does not bound matching | [Run implementation](../../packages/postgres-adapter/src/repositories/reconciliation-repository.ts#L402), [matcher](../../packages/core/src/reconciliation/index.ts); profile memory and CPU before large imports |
| Separate runtime/auth pools | Pool limits are per process and both consume PostgreSQL connections; replicas multiply them | [Client defaults](../../packages/postgres-adapter/src/client.ts), [host budgets](../../examples/self-hosted/CONFIGURATION.md#resource-controls); reserve connections for readiness and operators |
| Process-local resource controls | Restarts reset quotas; replicas multiply allowances and metrics state | [Host protection](../../examples/self-hosted/src/api/resource-protection/host-protection.ts); distributed enforcement/metrics aggregation remain host work |

## Existing profiling tool

[`scripts/profile-grant-reservations.ts`](../../scripts/profile-grant-reservations.ts) creates a synthetic
reservation-history fixture with at least 10,000 capacity versions and runs EXPLAIN (ANALYZE, BUFFERS,
FORMAT JSON) for latest, baseline DISTINCT and bounded batch lookups. It checks correctness and
indexed latest-version row counts, emits execution times/query plans and rolls back its fixture.
It requires an explicitly selected, already migrated disposable database. It does not reset that
DB, but still writes/locks/analyzes inside a transaction and is not a read-only production probe.

The script is evidence of an available profiling method, not a recorded cross-hardware benchmark.
It was not run in this audit. Reproduction should record exact revision, hardware, PostgreSQL/client
versions, indexes, dataset/cardinality, concurrency, cache state and returned plans; compare equivalent
fixtures before attributing improvement.

## Scaling assessment

Stateless host replicas can distribute independent-tenant/account traffic, subject to shared DB
capacity and host-owned identity/limit stores. There is no shipped sharding, partition-management,
read-replica routing or HA orchestration. Changing database isolation or moving reads to replicas
can change consistency; measure and test those designs rather than treating them as deployment-only
switches. PostgreSQL 16 is the only validated persistence major in repository CI.

A representative acceptance workload should include hot/cold accounts, ordinary/grant postings,
partial capture/reversal races, worst-case backdating, large lot counts and reconciliation. Collect
p50/p95/p99 latency, errors, lock waits/deadlocks, pool queueing, CPU, WAL/storage and rollback cost.
These are proposed measurements; none is claimed as completed. Maintain the financial/tenant/retry
[invariants](../product/invariants.md) while tuning.
