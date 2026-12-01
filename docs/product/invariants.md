# Ledger Guarantees and Invariants

These rules define the behavior integrators may rely on. The OpenAPI contract defines transport shapes; core and persistence tests define executable behavior. Posting balance is covered by the [transaction entity tests](../../packages/core/src/transaction/entity.test.ts) and [posting integration tests](../../packages/postgres-adapter/test/integration/transaction-posting.integration.test.ts). Tenant isolation is exercised by the [account](../../packages/postgres-adapter/test/integration/account-repository.integration.test.ts) and [transaction query](../../packages/postgres-adapter/test/integration/transaction-query.integration.test.ts) integration suites.

## Posting

- Every transaction has at least two entries and total debits equal total credits.
- Transaction entries use the transaction currency and accounts from the same ledger.
- Account currency must match the posting currency.
- Monetary values use integer minor units; floating-point amounts are not accepted.
- A posting is immutable. Reversal creates an opposite transaction; correction atomically creates a reversal and replacement.
- Backdated `effective_at` changes accounting time without rewriting creation history.

## Isolation and consistency

- Every core record belongs to a tenant; repository operations scope reads and writes by tenant.
- State-changing operations run inside explicit PostgreSQL transactions.
- Bulk posting is all-or-nothing. Correction and hold transitions are atomic.
- Credit-grant refunds remove only current unspent, unreserved, unexpired capacity and append immutable `REFUND` lineage in the same transaction as their balanced posting.
- Posted and in-flight balances are derived within the same transaction as their source event.
- Core tables are not soft-deleted.

## Idempotency

Idempotency is layered rather than owned by a single component. Application services validate commands before persistence. The PostgreSQL adapter executes the write transaction, compares an existing payload with the retry, and returns the existing result only for an identical request. The database unique index on `(tenant_id, reference)` provides the final concurrency boundary. Reusing a reference with a different payload fails instead of silently changing state. Bulk, reversal, correction, and hold operations preserve their documented idempotent and atomic behavior.

Credit-grant refund references are tenant-scoped idempotency keys. An identical grant and amount retry returns the original refund transaction; changing the grant or amount conflicts.

Transaction payload identity includes ledger, currency, normalized nullable description, explicit effective time, relation metadata, and the complete entry multiset (account, signed amount, and currency). Entry order is not significant; entry multiplicity is significant. Omitting `effective_at` means the server assigns accounting time on first creation, so a retry must also omit it unless the original explicit value is known.

The behavior is covered by the [posting](../../packages/postgres-adapter/test/integration/transaction-posting.integration.test.ts), [reversal](../../packages/postgres-adapter/test/integration/transaction-reversal.integration.test.ts), and [correction](../../packages/postgres-adapter/test/integration/transaction-correction.integration.test.ts) integration suites.

## Operational adjustments

Operational credit and debit adjustments are balanced postings with an explicit target account and offset account. Every command requires a tenant-wide reference, positive int64 minor-unit amount, description, host-defined reason code, and opaque actor ID, and may include opaque attributes. The reason catalog and authorization policy remain host responsibilities.

Each accepted adjustment is an immutable, auditable ledger event created atomically with its posting. An exact retry returns the original transaction without posting again, while reusing the reference for a different command conflicts. Account `overdraft_policy` remains the negative-capacity authority, so a rejected adjustment leaves ledger state unchanged.

A debit adjustment against a grant-enabled target account consumes existing eligible grant capacity. Crediting a grant-enabled account through an adjustment is rejected; hosts that need new spendable grant capacity must issue a grant instead.

## Bounded statements

Account statements use the same historical snapshot boundary as `balance-as-of`. The opening balance
includes events effective at `from`; statement movements cover `(from, as_of]`, and the closing
balance includes events effective at `as_of`. For a stable committed dataset, each of posted, reserved, and available minor
units reconciles as opening plus all movement deltas equals closing. Movement pages are ordered by
`(effective_at, id)` ascending and the opaque cursor encodes that complete tie-break tuple. It is
bound to tenant, account, `from`, and `as_of`. Reconciliation applies after aggregating movement
deltas from every page; each page repeats the same range-level opening and closing values.

Credit statements expose a flat, bounded stream of immutable grant-capacity versions rather than
nesting an unbounded lot array. They include issuance, consumption, compensation, reversal, refund,
expiration, and hold reservation/release provenance. Their opening and closing available totals use
the same explicit `from` and `as_of` operational boundaries. Unlike account statements, their time
basis is capacity-version `created_at`: credit capacity has operational provenance but no independent
accounting-effective clock. Credit movements therefore expose equal `effective_at` and `created_at`
values, are ordered by `(created_at, id)` ascending, and use a cursor additionally bound to an
optional grant filter. Product labels and redaction policy are host responsibilities.

The fixed `as_of` boundary excludes events written later with a later statement time. It is not a
database transaction snapshot shared across HTTP requests: if a posting is inserted later with an
`effective_at` inside an account statement's existing range, clients that require a frozen export
must restart pagination. This distinction matters because account snapshots deliberately propagate
backdated postings through later materialized balances.

## Authentication contract

The reference HTTP composition exchanges an API key for an access token with an exact default TTL of 900 seconds. Revoking the backing API key invalidates its access tokens on the next authenticated request. Hosts remain responsible for key storage, TLS, secret rotation, and perimeter controls.

## Guarantee layers and evidence

This table separates application behavior, database defenses and test-source evidence. A test listed
here is not a claim it was run in this audit; current execution results are in
[audit metadata](../ai-context/audit-metadata.md). Supported service behavior assumes callers use the
application ports and a correctly configured host. Unrestricted owner SQL is a different trust boundary.

| Guarantee | Code authority | PostgreSQL defense | Test evidence / proof boundary |
| --- | --- | --- | --- |
| Balanced, nonzero, same-asset entries | `TransactionEntity`, `CreateTransactionUseCase`, entry validators | Typed columns, scoped FKs and grant attribution guards; not every application rule is a universal direct-SQL constraint | Core entity/use-case tests; posting and asset-model integration suites |
| Atomic financial effects | Resource repository transaction callbacks; unit-of-work binding | BEGIN/COMMIT/rollback, including deferred constraint failure | Posting, grant-hardening, correction and unit-of-work integration suites |
| Retry identity | Payload/entry-multiset and metadata comparison; core command validation | Tenant/reference unique indexes plus operation locks | Posting/reversal/correction/adjustment/hold/grant integration suites; no universal retry semantics for all create APIs |
| Prevent spending reserved/absent capacity | Available-balance policy; signed atomic account updates; locked grant allocation | Row locks, overdraft/reservation checks, nonnegative capacity and deferred provenance checks | Available-balance and grant-hardening concurrent integration scenarios |
| Historical balances and statements | Same-transaction snapshots; backdated propagation | Snapshot deduplication and time/ID indexes | Balance/statement integration suites; no frozen multi-request snapshot |
| Preserve original financial events | Reversals/corrections append compensating entries; no update/delete service API | Grant lineage/capability/metadata guards; least-privilege role restricts mutation | Metadata, reversal, correction, grant and security suites; owner access is trusted, ordinary journal immutability is not a blanket DB trigger guarantee |
| Tenant isolation | Tenant-scoped inputs/predicates and unit-of-work checks | Transaction-local tenant context, scoped FKs, baseline RLS plus optional full overlay | Security-baseline and cross-tenant integration tests; shared runtime SQL can change its trusted tenant GUC |
| Exact integer arithmetic | bigint money/entry arithmetic; explicit positive-int64 grant/adjustment validation | bigint range rejects overflow and rolls back | Grant boundary tests; generic posting/projection overflow consistency needs broader acceptance evidence |
| Safe client errors | Shared branded error catalogue and HTTP mapper; driver error translation | SQLSTATE used internally, diagnostics excluded from DTOs | Core/HTTP error tests, adapter privacy tests, host canary lifecycle tests; deployment log hygiene remains host acceptance |

### Races, deadlocks and recovery

Account mutations serialize on database rows; grant-enabled account/grant locking has a documented
order. Existing tests exercise competing reservations, partial captures, refunds, adjustments and
same-reference retries. This is evidence for those scenarios, not a proof that every multi-account
bulk/correction/host lock interleaving is deadlock-free. A PostgreSQL victim transaction rolls back;
the package does not automatically retry deadlocks or serialization errors. Hosts should retry only
an operation whose [retry contract](../integration/idempotency.md) permits it, preserving its exact
command and resolving an ambiguous commit outcome through reads.

`ALLOW` explicitly permits a negative normalized balance. A host must select `DISALLOW` for an
account whose available funds must bound spending. Incoming held funds are excluded from available
capacity. Correctness still depends on authenticated tenant inputs, explicit transactions and not
bypassing the application with privileged SQL. External payments, usage measurement and outbox
consumers require their own idempotency and reconciliation.

Financial history is immutable through the supported operations, while current account projections
and backdated account snapshots are mutable. Grant capacity versions are append-only rebuildable
projections. Restore/repair must follow [recovery procedures](../runbooks/portable-backup-restore.md),
not manual balance or lineage edits. No cryptographic tamper-proofing, certification or regulatory
compliance follows from these guarantees.
