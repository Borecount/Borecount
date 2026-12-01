# Technical debt and audit follow-ups

This register owns current technical findings and proposed follow-ups. It is not an implementation
plan or an authorized roadmap. Severity reflects the stated trigger/impact, not a claim of observed
production damage. The audit changed documentation only. [Metadata](../ai-context/audit-metadata.md)
records the inspected revision and executed checks.

**Critical:** no critical correctness/security defect was demonstrated by this audit. This is not
proof of absence; real-PostgreSQL concurrency, deployment security and restore acceptance were not
rerun. Do not manufacture Critical findings from missing evidence.

| ID / severity | Finding and evidence | Trigger / impact | Proposed next verification or correction |
| --- | --- | --- | --- |
| D1 / High | No supported in-place 0.7.0-to-0.8.0 data migration: [0.8.0 release](../releases/0.8.0.md#postgresql-baseline-reset), [current SQL](../../drizzle/0000_2026-11-09-baseline.sql) | A data-bearing old-chain installation cannot safely follow a normal forward upgrade | Keep the existing release/history; design and rehearse a separate data-preserving conversion before promising support |
| D2 / High | Statement components are separate queries under the session default: [client](../../packages/postgres-adapter/src/client.ts#L135), [account statement](../../packages/postgres-adapter/src/repositories/statement-repository.ts#L41), [credit statement](../../packages/postgres-adapter/src/repositories/statement-repository.ts#L150) | Under READ COMMITTED, a concurrent writer may commit between opening/closing/page reads within one request; fixed as_of alone does not prove a coherent response | Potential consistency defect, not runtime-reproduced here. Add controlled concurrent-writer tests, including backdated account events; assess one-statement or repeatable-read semantics before strengthening the contract |
| D3 / Medium | Ordinary posting accepts arbitrary-size nonzero bigint; HTTP only validates decimal syntax: [Money](../../packages/core/src/base/money.ts), [entry validator](../../packages/core/src/entry/validators.ts), [schema](../../packages/http/src/contracts/transactions.ts#L20). Grants/adjustments validate int64 explicitly | Oversized entries or accumulated projections can fail at PostgreSQL bigint overflow; `22003` is not in [constraint-code mapping](../../packages/postgres-adapter/src/client.ts#L20), so safe generic persistence failure rather than uniform early validation is expected | Add positive/negative entry and cumulative overflow/rollback cases; define stable public error semantics. No silent rounding or persisted corruption was demonstrated |
| D4 / Medium | Reconciliation loads all upload rows and all ledger transactions/entries before in-memory matching: [run](../../packages/postgres-adapter/src/repositories/reconciliation-repository.ts#L402), [matcher](../../packages/core/src/reconciliation/index.ts#L156) | Large ledgers increase memory, CPU, query parameter size and transaction duration; paginated history does not bound matching work | Measure representative ledgers, define bounded run scope/limits and host admission controls; do not publish a throughput claim |
| D5 / Medium | Generic orchestration, cursor semantics and FEFO policy remain in PostgreSQL adapter: [service factories](../../packages/postgres-adapter/src/application-services.ts), [cursor](../../packages/postgres-adapter/src/paginate-by-cursor.ts), [allocation](../../packages/postgres-adapter/src/repositories/grant-hold-allocation.ts) | Alternative persistence must reproduce behavior currently intertwined with SQL; architecture intent differs from implementation | Scope a separate extraction with port/contract tests; do not treat current placement as precedent |
| D6 / Medium | Lock order is operation-specific; bulk keeps acquired locks across items and host unit of work can add locks: [bulk](../../packages/postgres-adapter/src/repositories/transaction-repository.ts#L152), [unit of work](../../packages/postgres-adapter/src/unit-of-work.ts) | Opposite multi-item account order or external host locks may still deadlock; no automatic retry loop exists | Test adversarial bulk/correction/hold/host interleavings and verify full rollback/replay. No universal deadlock-free guarantee |
| D7 / Medium | Backdated writes update later snapshots: [posting propagation](../../packages/postgres-adapter/src/repositories/transaction-repository.ts#L797), [snapshot limits](../product/snapshot-guarantees.md) | Old effective dates can amplify writes and change previously traversed statement/history pages | Measure long histories; define host import/period policy. Period closing and alternative checkpoint models are proposals, not shipped features |
| D8 / Medium | No uniform single-snapshot statement/export acceptance or production capacity/HA evidence in CI: [CI](../../.github/workflows/ci.yml), [tests](./testing.md) | Green package checks cannot establish deployment RPO/RTO, replica fairness, volume limits or certified security | Host workload, restoration, failover and composed log/authorization acceptance remain necessary |
| D9 / Low | Baseline SQL comments call account snapshots immutable: [comments](../../drizzle/0000_2026-11-09-baseline.sql#L1236), despite propagation updates | Schema explorers can repeat a false guarantee | Documentation corrected; preserve published SQL. Correct comments only through an authorized generated migration, outside this task |
| D11 / Low | Package README repository-relative links may not resolve on npm; shipped security runbook rewrites selected links during build: [build manifest](../../packages/postgres-adapter/package.json), [packed checks](../../scripts/verify-packed-packages.sh) | Navigation can differ between source checkout, tarball and npm rendering | Keep package-artifact link checks separate from repository/ZIP link checks; validate every published context during a future package change |

## Markers, incomplete modules and unused code

The eligible tracked source scan found no TODO/FIXME/HACK/XXX markers. That does not establish that
all modules are complete. Explicit runtime errors mostly enforce fail-fast validation or test fault
injection; they are not automatically stubs. There is no shipped settlement, FX, metering, pricing,
UI, payment connector or event-delivery subsystem; see the [feature matrix](../product/feature-matrix.md).

No dead-code elimination or dynamic usage proof was performed. In particular, the low-level
`base/UnitOfWork`, validating transaction use case, exported concrete repository methods and shared
contract harness have distinct consumers/contracts; absence from one host does not justify deletion.
The [public API tests](../../packages/http/src/test/public-api.test.ts) and manifests must be checked
before declaring any exported symbol unused. The experimental/profile boundary is the synthetic
[reservation profiling script](../../scripts/profile-grant-reservations.ts), not a production benchmark.

## Breaking changes and documentation status

Current breaking changes and upgrade actions remain in the [changelog](../../CHANGELOG.md),
[0.8.0 notes](../releases/0.8.0.md) and [versioning](../integration/versioning.md). Independent adapter
0.8.1 packaging changes do not alter financial behavior. This audit corrected stale grant-hold,
UUIDv7, snapshot-mutability, retry and navigation statements; the
[documentation audit](./documentation-audit.md) records each document's disposition. Historical
release notes and measured drill reports remain historical sources, not current promises.

## Resolved documentation scaffolding

D10 is closed in this audit: the empty `GOKIN.md` scaffold was removed after user review.
[AGENTS](../../AGENTS.md) remains the repository instruction authority, with
[AI context](../ai-context/README.md) providing reading routes. No substantive instruction was lost.
