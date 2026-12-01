# Architecture

This page owns structural relationships and extension boundaries. [Product overview](../product/overview.md)
owns positioning; [transaction flows](../product/transaction-flows.md) owns write-path detail;
[ADR 0001](../adr/0001-tenant-assets.md) records the asset decision. The
[project map](./project-map.md) identifies individual files, symbols and tests.

## Dependencies and responsibilities

```mermaid
flowchart TD
  Host[Host application: identity, configuration, lifecycle] --> Fastify[fastify-routes]
  Host --> Express[express-routes]
  Host --> PG[postgres-adapter]
  Fastify --> HTTP[http: schemas, DTOs, error mapping]
  Express --> HTTP
  Fastify --> Core[core: domain, services, ports]
  Express --> Core
  HTTP --> Core
  PG --> Core
  PG --> DB[(PostgreSQL 16)]
```

These are production package dependencies from the five `package.json` manifests. The host chooses
one HTTP adapter. PostgreSQL does not depend on HTTP; HTTP has no framework or database runtime
dependency. Core has zero external runtime dependencies but uses built-in `node:crypto`.
[Boundary tests](../../packages/http/src/test/dependency-guardrails.test.ts) and
[public API tests](../../packages/http/src/test/public-api.test.ts) cover selected boundaries,
not an exhaustive proof for every module.

Core services accept repository ports from
[`application/repositories.interface.ts`](../../packages/core/src/application/repositories.interface.ts).
They validate inputs and dispatch persistence work. Domain entities and
[`CreateTransactionUseCase`](../../packages/core/src/transaction/use-cases/create-transaction.use-case.ts)
validate balanced entries and account/ledger/asset relationships. The use case validates and returns
a summary; it does **not** persist a posting. Applications normally use `TransactionService.create`
with the PostgreSQL implementation.

The present adapter includes service factories, FEFO allocation, workflow sequencing and cursor
semantics. Some of this is persistence-neutral policy/orchestration and is acknowledged migration
debt, not the intended boundary. See [technical debt](../quality/technical-debt.md); this audit does
not extract it or change ownership.

## Request and transaction boundary

```mermaid
sequenceDiagram
  participant Client
  participant Host
  participant Routes as Framework adapter
  participant Service as Core service
  participant Repo as PostgreSQL repository
  participant DB as PostgreSQL
  Client->>Host: Authenticated financial command
  Host->>Routes: Trusted tenant/key context
  Routes->>Service: Validated camelCase command, bigint amounts
  Service->>Repo: Validated application input
  Repo->>DB: BEGIN; transaction-local tenant context
  Repo->>DB: Validate accounts; lock; resolve reference
  alt New command
    Repo->>DB: Entries, balances, snapshots, optional grant lineage
  else Exact retry
    Repo->>DB: Read original result
  end
  Repo->>DB: COMMIT including deferred checks
  Repo-->>Service: Result or safe application error
  Service-->>Routes: Result
  Routes-->>Client: DTO with decimal strings or safe error
```

See [`client.ts`](../../packages/postgres-adapter/src/client.ts) for `runTx` and `runTenantTx`.
Tenant context is set with transaction-local `set_config`, before tenant queries. There is no
explicit isolation-level override in that factory: the database/session default applies, normally
READ COMMITTED. Do not infer serializable isolation or automatic deadlock retries. Account updates,
locks, unique keys and SQL guards provide operation-specific consistency.

[`createUnitOfWork`](../../packages/postgres-adapter/src/unit-of-work.ts) binds a tenant's services,
provisioning and typed host `tx` to one transaction. Callback failure rolls back host and ledger
writes; nesting and cross-tenant inputs are rejected. Global bootstrap and global authentication
belong outside the tenant callback. This does not atomically commit remote payments or deliver an
outbox; hosts implement external delivery and compensation.

## Public and internal interfaces

A source-level `export` is not automatically an npm entry point. The manifests' `exports`, their
barrels and build inputs define package reachability. Consult the [public API guide](../integration/public-api.md)
before importing a symbol. Route implementation classes, row mappers and query helpers normally
remain internal. Some repository transaction helpers are reachable as public class methods even
though they are absent from core ports; avoid coupling new integrations to them.

Extension points are core repository ports, injected `Clock`, the PostgreSQL host schema/unit of
work, required adjustment authorization callbacks, and host-owned authentication/global error
handlers. Alternative persistence must implement the same tenant, retry, atomicity and pagination
behavior; there is no second shipped persistence backend. Financial events are persisted records,
not a delivered event bus. No package promises webhook or subscription delivery.

## Host compositions

The local [self-hosted example](../../examples/self-hosted/README.md) uses published npm packages
and owns authentication, rate limits, observability, provisioning and shutdown. Its npm lock is
independent of the workspace Bun lock. The public reference demo is a separate repository and was
not inspected here; deployment and commercial service availability are not established by this
checkout. Security role deployment is a separate [overlay](../integration/self-hosted-security.md),
not an automatic side effect of package migration.
