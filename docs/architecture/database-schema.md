# Database schema guide

The executable schema in [`packages/postgres-adapter/src/schema.ts`](../../packages/postgres-adapter/src/schema.ts) is authoritative for columns, types, constraints, indexes, and relationships. Drizzle does not currently carry a description for every column into PostgreSQL, so this guide documents intent. Non-obvious monetary columns also have nearby source comments and PostgreSQL `COMMENT ON COLUMN` statements in the migration that introduced them.

## Shared conventions

- `id` is a UUIDv7 primary key unless a table declares a composite key.
- `tenant_id` is the ownership boundary. Composite foreign keys keep ledger objects inside the same tenant and ledger.
- `created_at` is database creation time; `updated_at` is the last projection mutation time where present; `effective_at` is accounting time.
- `currency` is the external asset code copied for API compatibility; `asset_id` is the tenant-scoped relational identity.
- Monetary integers are minor units. Only `entries.signed_amount_minor`, `hold_entries.signed_amount_minor`, posted balances, and reservation deltas are signed accounting values. Capacity and lifecycle counters are non-negative magnitudes.

## Core ownership and authentication

- `tenants`: `id`, display `name`, and `created_at` for each isolation boundary.
- `assets`: tenant asset `code`, decimal `scale`, and creation time. `(tenant_id, code)` is unique.
- `api_keys`: tenant-scoped key `name`, authorization `role`, one-way `key_hash`, issue time, and nullable `revoked_at`.
- `ledgers`: tenant-scoped ledger `name` plus creation and update timestamps.

## Accounts and journal

- `accounts`: belongs to a tenant and ledger; optional stable `code`; display `name`; natural `side` (`DEBIT` or `CREDIT`); `overdraft_policy`; asset identity; signed posted `balance_minor`; signed pending `reserved_delta_minor`; `grant_enabled`; timestamps. `balance_minor` and `reserved_delta_minor` are lock-protected projections, while journal entries remain the accounting authority.
- `transactions`: tenant/ledger transaction header with idempotency `reference`, asset, optional `description`, immutable nullable JSON-object `metadata`, accounting `effective_at`, and database `created_at`. Omitted metadata is SQL `NULL`, distinct from an empty object; PostgreSQL `jsonb` equality defines retry identity. Canonical JSON text is limited to 16 KiB, and a trigger rejects metadata updates. `hold_id` links a hold commit. `related_transaction_id` plus `relation_type` identifies a reversal or correction relationship.
- `entries`: immutable transaction legs. `signed_amount_minor > 0` is DEBIT and `< 0` is CREDIT; all legs of a transaction sum to zero. `transaction_id`, `account_id`, asset identity, and `created_at` define scope and provenance.
- `holds`: reservation header with idempotency `reference`, asset, description, lifecycle `state`, positive `original_amount_minor`, non-negative `remaining_amount_minor`, and created/applied/voided timestamps.
- `hold_entries`: immutable signed hold legs with the same sign convention as posted entries. They are the authority used to commit or release a hold.
- `balance_snapshots`: materialized event projection for historical reads. Backdated postings update later `posted_minor` values in the same transaction; see [snapshot guarantees](../product/snapshot-guarantees.md). `event_type` and `source_id` identify the mutation; `posted_minor` and `reserved_delta_minor` copy the account projections at `effective_at`; `created_at` records persistence time.

## Credit grants

- `credit_grants`: grant identity and idempotency reference; beneficiary `account_id`; `funding_account_id`; issuance `transaction_id`; optional external reference and expiry; creation time.
- `credit_grant_entries`: allocation of a positive `amount_minor` magnitude from one ledger entry to a grant, classified as issuance, reversal, consumption, compensation, refund, or expiration. `(grant_id, entry_id)` is the primary key.
- `credit_grant_hold_allocations`: immutable positive allocation of a grant to a hold entry; reserves exact lots without posting financial entries.
- `credit_grant_capacity_versions`: append-only capacity projection per grant and version. It stores non-negative granted, reversed, consumed, compensated, expired, remaining and reserved magnitudes. Available grant capacity is remaining minus reserved. New versions identify their source financial entry, hold allocation or voided hold. See the [write-path overview](../product/transaction-flows.md).

## Reconciliation

- `recon_uploads`: an imported source batch, its record count, and creation time.
- `recon_records`: normalized external record with source/external identity, amount, currency, reference, optional description, occurrence time, raw JSON, and creation time.
- `recon_rules`: tenant matching rule with name, nullable description, JSON `criteria`, and creation time. There is no enabled flag.
- `recon_runs`: execution header connecting tenant, ledger and upload; stores strategy, the `matching_rule_ids` UUID array, status, dry-run flag, start/completion times and summary counters. There is no persisted error or separate created-at column.
- `recon_results`: one run result linking an optional external record and optional internal transaction, with external ID, match status, reason, candidate transaction ID array and creation time.

## Why projections exist

`accounts.balance_minor` is the posted balance; there is no separate `posted_minor` on the current account row. `reserved_delta_minor` is the current account-level reservation aggregate. Grant capacity versions additionally store the outstanding reservation of each grant. These projections are updated atomically with journal or hold events and checked against immutable provenance in tests. They avoid replaying an unbounded journal on every authorization while preserving entries, hold entries and grant allocations as the reconstructable source of truth.

## Relationships

```mermaid
erDiagram
  tenants ||--o{ assets : registers
  tenants ||--o{ api_keys : owns
  tenants ||--o{ ledgers : owns
  ledgers ||--o{ accounts : contains
  assets ||--o{ accounts : denominates
  ledgers ||--o{ transactions : records
  accounts ||--o{ entries : receives
  transactions ||--o{ entries : contains
  ledgers ||--o{ holds : reserves
  holds ||--o{ hold_entries : contains
  holds o|--o{ transactions : captured_by
  accounts ||--o{ balance_snapshots : projects
  accounts ||--o{ credit_grants : beneficiary
  accounts ||--o{ credit_grants : funding
  transactions ||--o| credit_grants : issues
  credit_grants ||--o{ credit_grant_entries : attributes
  entries ||--o{ credit_grant_entries : explains
  credit_grants ||--o{ credit_grant_hold_allocations : reserves
  hold_entries ||--o{ credit_grant_hold_allocations : allocates
  credit_grants ||--o{ credit_grant_capacity_versions : projects
  tenants ||--o{ recon_uploads : imports
  recon_uploads ||--o{ recon_records : contains
  recon_uploads ||--o{ recon_runs : compares
  ledgers ||--o{ recon_runs : scopes
  tenants ||--o{ recon_rules : configures
  recon_runs ||--o{ recon_results : produces
  recon_records o|--o{ recon_results : external_candidate
  transactions o|--o{ recon_results : internal_candidate
```

This is a logical relationship diagram, not a substitute for the exact composite foreign keys.
`recon_runs` stores the matching-rule ID array for historical inspection, not a separate criteria snapshot; there is no
many-to-many join table. Results may have an external record, an internal transaction, or candidate
IDs depending on status. A transaction's self-reference records reversal/correction lineage.
Tenant and ledger parts of composite keys prevent cross-scope attribution where declared; mandatory
repository predicates and the host security overlay remain necessary for other relationships.

## Keys, constraints and access paths

The field/type inventory below includes the baseline plus the added `matching_rule_ids` column. Exact FK/check/index definitions live
in [schema.ts](../../packages/postgres-adapter/src/schema.ts) and the three SQL migrations; SQL functions,
triggers and RLS are also part of the persisted contract and cannot be inferred from Drizzle alone.

- Most tables use a UUID primary key. `credit_grant_entries` instead uses `(grant_id, entry_id)`.
  UUIDv7 generation is for identity/order locality, not a credential or proof of event ordering.
- Tenant asset codes and ledger account codes (when non-null) have scoped unique keys. Credentials
  have globally unique hashes. Transactions, holds and grants have tenant/reference unique indexes.
- Reversal relation uniqueness prevents multiple source reversals. Grant issuance/reversal partial
  unique indexes constrain lineage. Financial attribution has composite tenant/ledger/account FKs.
- Grant capability requires CREDIT/DISALLOW. Hold state/amount checks constrain remaining capacity.
  Signed-entry, lineage-sign, nonnegative capacity, metadata-object/size and reservation checks provide
  additional defense. Deferred grant consistency triggers reject incomplete attribution at commit.
- Snapshot deduplication uses tenant/event/source/account. Historical access uses account and
  accounting-time ordering. Grant lists use tenant/creation/ID and due-expiry access paths; latest
  capacity uses grant/version. Reconciliation history adds tenant/filter/order indexes in 0001/0002.
- Delete behavior is predominantly RESTRICT; the adapter provides no core-table soft-delete API.
  Key revocation is a lifecycle timestamp, not deletion of financial history.

## Transactions, locks and isolation

[`runTenantTx`](../../packages/postgres-adapter/src/client.ts) starts an explicit transaction and sets
`app.tenant_id` locally. The factory supplies no isolation-level override; the database/session
default applies (normally READ COMMITTED). There is no package-wide serializable or automatic
transaction-retry contract. The portable backup exporter separately uses a repeatable-read snapshot.

Grant-enabled account mutations lock accounts in ID order before FEFO grant locks. Ordinary account
projection updates take row locks in account order. Commit/void serialize on the hold row first.
Grant creation uses a tenant/reference advisory lock; trusted provisioning serializes bootstrap
and same-tenant retries with advisory locks. Expiration workers use bounded candidate selection and
SKIP LOCKED as explained in the [expiration runbook](../runbooks/credit-grant-expiration.md).
The [flow guide](../product/transaction-flows.md) owns operation details; these rules reduce contention
and ordering hazards but do not establish that arbitrary host/bulk lock combinations are deadlock-free.

## Financial representation and assets

PostgreSQL monetary columns are signed 64-bit `bigint`; application arithmetic uses arbitrary-
precision JavaScript `bigint`, HTTP uses decimal strings. No float conversion or implicit scaling
occurs in posting. An asset's scale (integer 0–18) tells the host how to convert display units;
it does not multiply amounts automatically. Fiat, points and AI credits can be separate tenant
assets/accounts, each posting still using one asset. Grant lots add funding/expiry provenance to a
CREDIT/DISALLOW account, not a new economic currency. See [ADR 0001](../adr/0001-tenant-assets.md).

Individual values and accumulated projections must fit `[-2^63, 2^63-1]`. Grant/adjustment amounts
have explicit core positive-int64 validation; generic `Money`/entry validation is less restrictive.
Database overflow aborts the transaction rather than rounding, but uniform early overflow errors
and boundary coverage are an [audit follow-up](../quality/technical-debt.md). Do not assume all
syntactically valid decimal strings can be persisted.

## Migrations

The current SQL chain is:

1. [0000 baseline](../../drizzle/0000_2026-11-09-baseline.sql): tables, enums, keys, indexes, SQL guards,
   capacity triggers and baseline RLS.
2. [0001 reconciliation history](../../drizzle/0001_2026-11-10-reconciliation-run-rules-and-history-indexes.sql):
   persisted matching-rule history and access paths.
3. [0002 filtered history](../../drizzle/0002_2026-11-10-reconciliation-filtered-history-indexes.sql):
   additional upload/run history indexes.

Drizzle metadata is generated input/history; do not edit it by hand. The adapter packages SQL and
journal at `borecountMigrationsPath`. The 0.8.0 baseline replaces the old 0.7.0 history without a
supported in-place data upgrade; see [migration policy](../integration/versioning.md). The
[security overlay](../integration/self-hosted-security.md) is separately installed by the host and
expands baseline RLS/grants. It is not a fourth library migration. Migration 0001 adds a NOT NULL rule-ID array without a
default/backfill; a manually populated baseline-only `recon_runs` table is not a supported staged
upgrade. The 0.8.0 clean-install chain is intended to finish before application traffic.

## Column and type inventory

`?` means nullable; omitted `?` means NOT NULL. Enum names are defined in the schema.
Defaults and exact composite constraints remain in the linked executable schema. This table is
a navigation snapshot of all 19 current tables after 0000–0002, not migration-generation input.

| Table | Columns: SQL type |
| --- | --- |
| `accounts` | `id: uuid`, `tenant_id: uuid`, `ledger_id: uuid`, `code?: text`, `name: text`, `side: account_side`, `overdraft_policy: overdraft_policy`, `currency: text`, `asset_id: uuid`, `balance_minor: bigint`, `reserved_delta_minor: bigint`, `grant_enabled: boolean`, `created_at: timestamp with time zone`, `updated_at: timestamp with time zone` |
| `api_keys` | `id: uuid`, `tenant_id: uuid`, `name: text`, `role: text`, `key_hash: text`, `created_at: timestamp with time zone`, `revoked_at?: timestamp with time zone` |
| `assets` | `id: uuid`, `tenant_id: uuid`, `code: text`, `scale: integer`, `created_at: timestamp with time zone` |
| `balance_snapshots` | `id: uuid`, `tenant_id: uuid`, `ledger_id: uuid`, `account_id: uuid`, `event_type: balance_snapshot_event_type`, `source_id: uuid`, `posted_minor: bigint`, `reserved_delta_minor: bigint`, `effective_at: timestamp with time zone`, `created_at: timestamp with time zone` |
| `credit_grant_capacity_versions` | `id: uuid`, `tenant_id: uuid`, `ledger_id: uuid`, `account_id: uuid`, `grant_id: uuid`, `source_entry_id?: uuid`, `source_allocation_id?: uuid`, `source_hold_id?: uuid`, `version: bigint`, `granted_minor: bigint`, `reversed_minor: bigint`, `consumed_minor: bigint`, `compensated_minor: bigint`, `expired_minor: bigint`, `remaining_minor: bigint`, `reserved_minor: bigint`, `created_at: timestamp with time zone` |
| `credit_grant_entries` | `tenant_id: uuid`, `ledger_id: uuid`, `account_id: uuid`, `grant_id: uuid`, `entry_id: uuid`, `kind: credit_grant_entry_kind`, `amount_minor: bigint` |
| `credit_grant_hold_allocations` | `id: uuid`, `tenant_id: uuid`, `ledger_id: uuid`, `account_id: uuid`, `grant_id: uuid`, `hold_entry_id: uuid`, `amount_minor: bigint`, `created_at: timestamp with time zone` |
| `credit_grants` | `id: uuid`, `tenant_id: uuid`, `ledger_id: uuid`, `account_id: uuid`, `funding_account_id: uuid`, `reference: text`, `external_reference?: text`, `transaction_id: uuid`, `expires_at?: timestamp with time zone`, `created_at: timestamp with time zone` |
| `entries` | `id: uuid`, `tenant_id: uuid`, `transaction_id: uuid`, `account_id: uuid`, `signed_amount_minor: bigint`, `currency: text`, `asset_id: uuid`, `created_at: timestamp with time zone` |
| `hold_entries` | `id: uuid`, `tenant_id: uuid`, `hold_id: uuid`, `account_id: uuid`, `signed_amount_minor: bigint`, `currency: text`, `asset_id: uuid`, `created_at: timestamp with time zone` |
| `holds` | `id: uuid`, `tenant_id: uuid`, `ledger_id: uuid`, `reference: text`, `currency: text`, `asset_id: uuid`, `description?: text`, `state: hold_state`, `original_amount_minor: bigint`, `remaining_amount_minor: bigint`, `created_at: timestamp with time zone`, `applied_at?: timestamp with time zone`, `voided_at?: timestamp with time zone` |
| `ledgers` | `id: uuid`, `tenant_id: uuid`, `name: text`, `created_at: timestamp with time zone`, `updated_at: timestamp with time zone` |
| `recon_records` | `id: uuid`, `tenant_id: uuid`, `upload_id: uuid`, `external_id: text`, `source: text`, `amount_minor: bigint`, `currency: text`, `reference: text`, `description?: text`, `occurred_at: timestamp with time zone`, `raw?: jsonb`, `created_at: timestamp with time zone` |
| `recon_results` | `id: uuid`, `tenant_id: uuid`, `run_id: uuid`, `external_record_id?: uuid`, `external_id?: text`, `transaction_id?: uuid`, `status: reconciliation_result_status`, `reason: text`, `candidate_transaction_ids: jsonb`, `created_at: timestamp with time zone` |
| `recon_rules` | `id: uuid`, `tenant_id: uuid`, `name: text`, `description?: text`, `criteria: jsonb`, `created_at: timestamp with time zone` |
| `recon_runs` | `id: uuid`, `tenant_id: uuid`, `ledger_id: uuid`, `upload_id: uuid`, `strategy: text`, `matching_rule_ids: uuid[]`, `status: reconciliation_run_status`, `dry_run: boolean`, `matched_count: bigint`, `unmatched_external_count: bigint`, `unmatched_internal_count: bigint`, `mismatched_count: bigint`, `conflict_count: bigint`, `started_at: timestamp with time zone`, `completed_at?: timestamp with time zone` |
| `recon_uploads` | `id: uuid`, `tenant_id: uuid`, `source: text`, `record_count: bigint`, `created_at: timestamp with time zone` |
| `tenants` | `id: uuid`, `name: text`, `created_at: timestamp with time zone` |
| `transactions` | `id: uuid`, `tenant_id: uuid`, `ledger_id: uuid`, `hold_id?: uuid`, `related_transaction_id?: uuid`, `relation_type?: transaction_relation_type`, `reference: text`, `currency: text`, `asset_id: uuid`, `description?: text`, `metadata?: jsonb`, `effective_at: timestamp with time zone`, `created_at: timestamp with time zone` |

## Current index inventory

Baseline index definitions with 0001/0002 drops/additions applied. Names identify exact
[SQL](../../drizzle/0000_2026-11-09-baseline.sql) definitions; primary-key indexes are described above.
Column order matters for locking/query planning. This inventory is not a performance guarantee.

| Index | Table | Unique | Ordered key / predicate |
| --- | --- | --- | --- |
| `accounts_ledger_code_uq` | `accounts` | Yes | `(tenant_id,ledger_id,code) WHERE accounts.code is not null` |
| `accounts_ledger_id_idx` | `accounts` | No | `(ledger_id)` |
| `accounts_tenant_id_idx` | `accounts` | No | `(tenant_id)` |
| `accounts_tenant_ledger_id_uq` | `accounts` | Yes | `(tenant_id,ledger_id,id)` |
| `api_keys_key_hash_uq` | `api_keys` | Yes | `(key_hash)` |
| `api_keys_tenant_id_idx` | `api_keys` | No | `(tenant_id)` |
| `assets_tenant_code_uq` | `assets` | Yes | `(tenant_id,code)` |
| `assets_tenant_id_uq` | `assets` | Yes | `(tenant_id,id)` |
| `balance_snapshots_as_of_idx` | `balance_snapshots` | No | `(tenant_id,account_id,effective_at)` |
| `balance_snapshots_dedup_uq` | `balance_snapshots` | Yes | `(tenant_id,event_type,source_id,account_id)` |
| `balance_snapshots_source_idx` | `balance_snapshots` | No | `(tenant_id,source_id,event_type)` |
| `credit_grant_capacity_versions_grant_version_uq` | `credit_grant_capacity_versions` | Yes | `(grant_id,version)` |
| `credit_grant_capacity_versions_source_allocation_uq` | `credit_grant_capacity_versions` | Yes | `(source_allocation_id)` |
| `credit_grant_capacity_versions_source_entry_uq` | `credit_grant_capacity_versions` | Yes | `(grant_id,source_entry_id)` |
| `credit_grant_capacity_versions_source_hold_uq` | `credit_grant_capacity_versions` | Yes | `(grant_id,source_hold_id)` |
| `credit_grant_capacity_versions_tenant_grant_version_idx` | `credit_grant_capacity_versions` | No | `(tenant_id,grant_id,version)` |
| `credit_grant_entries_one_issuance_uq` | `credit_grant_entries` | Yes | `(grant_id) WHERE credit_grant_entries.kind = 'ISSUANCE'` |
| `credit_grant_entries_one_reversal_uq` | `credit_grant_entries` | Yes | `(grant_id) WHERE credit_grant_entries.kind = 'REVERSAL'` |
| `credit_grant_entries_tenant_account_idx` | `credit_grant_entries` | No | `(tenant_id,account_id)` |
| `credit_grant_entries_tenant_entry_idx` | `credit_grant_entries` | No | `(tenant_id,entry_id)` |
| `credit_grant_entries_tenant_grant_idx` | `credit_grant_entries` | No | `(tenant_id,grant_id)` |
| `credit_grant_hold_allocations_grant_hold_entry_uq` | `credit_grant_hold_allocations` | Yes | `(grant_id,hold_entry_id)` |
| `credit_grant_hold_allocations_grant_idx` | `credit_grant_hold_allocations` | No | `(tenant_id,grant_id)` |
| `credit_grant_hold_allocations_hold_entry_idx` | `credit_grant_hold_allocations` | No | `(tenant_id,hold_entry_id)` |
| `credit_grants_tenant_account_created_id_idx` | `credit_grants` | No | `(tenant_id,account_id,created_at,id)` |
| `credit_grants_tenant_created_id_idx` | `credit_grants` | No | `(tenant_id,created_at,id)` |
| `credit_grants_tenant_due_idx` | `credit_grants` | No | `(tenant_id,expires_at,created_at,id)` |
| `credit_grants_tenant_ledger_account_id_uq` | `credit_grants` | Yes | `(tenant_id,ledger_id,account_id,id)` |
| `credit_grants_tenant_reference_uq` | `credit_grants` | Yes | `(tenant_id,reference)` |
| `credit_grants_transaction_uq` | `credit_grants` | Yes | `(transaction_id)` |
| `entries_account_id_idx` | `entries` | No | `(account_id)` |
| `entries_tenant_account_id_uq` | `entries` | Yes | `(tenant_id,account_id,id)` |
| `entries_tenant_id_idx` | `entries` | No | `(tenant_id)` |
| `entries_transaction_id_idx` | `entries` | No | `(transaction_id)` |
| `hold_entries_account_id_idx` | `hold_entries` | No | `(account_id)` |
| `hold_entries_hold_id_idx` | `hold_entries` | No | `(hold_id)` |
| `hold_entries_tenant_account_id_uq` | `hold_entries` | Yes | `(tenant_id,account_id,id)` |
| `hold_entries_tenant_id_idx` | `hold_entries` | No | `(tenant_id)` |
| `holds_ledger_id_idx` | `holds` | No | `(ledger_id)` |
| `holds_tenant_reference_uq` | `holds` | Yes | `(tenant_id,reference)` |
| `ledgers_tenant_id_idx` | `ledgers` | No | `(tenant_id)` |
| `ledgers_tenant_id_uq` | `ledgers` | Yes | `(tenant_id,id)` |
| `recon_records_history_idx` | `recon_records` | No | `(tenant_id,upload_id,occurred_at,id)` |
| `recon_records_source_external_uq` | `recon_records` | Yes | `(tenant_id,source,external_id)` |
| `recon_results_run_idx` | `recon_results` | No | `(run_id)` |
| `recon_results_tenant_status_idx` | `recon_results` | No | `(tenant_id,status)` |
| `recon_rules_tenant_idx` | `recon_rules` | No | `(tenant_id)` |
| `recon_rules_tenant_name_uq` | `recon_rules` | Yes | `(tenant_id,name)` |
| `recon_runs_history_idx` | `recon_runs` | No | `(tenant_id,started_at,id)` |
| `recon_runs_ledger_history_idx` | `recon_runs` | No | `(tenant_id,ledger_id,started_at,id)` |
| `recon_runs_upload_history_idx` | `recon_runs` | No | `(upload_id,tenant_id,started_at,id)` |
| `recon_uploads_history_idx` | `recon_uploads` | No | `(tenant_id,created_at,id)` |
| `recon_uploads_source_idx` | `recon_uploads` | No | `(tenant_id,source)` |
| `transactions_effective_at_idx` | `transactions` | No | `(tenant_id,effective_at)` |
| `transactions_hold_id_idx` | `transactions` | No | `(hold_id)` |
| `transactions_ledger_id_idx` | `transactions` | No | `(ledger_id)` |
| `transactions_related_transaction_id_idx` | `transactions` | No | `(related_transaction_id)` |
| `transactions_relation_uq` | `transactions` | Yes | `(tenant_id,relation_type,related_transaction_id) WHERE transactions.related_transaction_id is not null` |
| `transactions_tenant_ledger_id_uq` | `transactions` | Yes | `(tenant_id,ledger_id,id)` |
| `transactions_tenant_reference_uq` | `transactions` | Yes | `(tenant_id,reference)` |
