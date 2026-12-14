# Borecount

The open-source credit ledger for AI and API products.

Reserve credits before execution. Capture actual usage costs. Release unused funds.
Keep every balance change auditable.

Embeddable TypeScript double-entry ledger with PostgreSQL persistence.
For AI SaaS, API products and developer infrastructure, Borecount supplies the ledger layer
behind prepaid credits, internal wallets and per-request spending caps. Your application
measures usage and sets prices; Borecount records balanced credit movements.

[Run the demo](https://borecount.dev/console.html) ·
[Demo source and local setup](https://github.com/Borecount/Borecount-demo) ·
[Quick Start](https://borecount.dev/quickstart.html)

## AI/API prepaid credits

Grant 100 credits → reserve 20 before execution → simulate a usage cost of 12 → capture 12 →
release the unused 8. The final posted and available balance is 88 credits.
A failed request can release the entire reservation without a usage posting.
The demo's first recommended guide runs this flow through REST or Library mode and shows
credit history, including reservation and release movements.

In the existing API, **reserve** is `holds.create`, **capture** is `holds.commit`, and
**release** is `holds.void`. A partial commit leaves the rest reserved until explicitly voided
or captured; it is not released automatically.

```ts
import type { ApplicationServices } from '@borecount/core/application';

// Host-composed services and already provisioned accounts using one tenant asset.
async function aiCreditRequest(
  services: ApplicationServices,
  scope: { tenantId: string; ledgerId: string; fundingId: string;
    creditsId: string; usageId: string; currency: string },
  requestId: string,
) {
  const { tenantId, ledgerId, fundingId, creditsId, usageId, currency } = scope;
  // Demo convention: asset scale 2, 100 minor units = 1 simulated credit.
  // creditsId is CREDIT-normal, grantEnabled, DISALLOW; funding/usage are ordinary.
  await services.creditGrants.create({
    tenantId, ledgerId, accountId: creditsId, fundingAccountId: fundingId,
    reference: `${requestId}:grant`, amountMinor: 10000n,
  });
  const hold = await services.holds.create({
    tenantId, ledgerId, reference: `${requestId}:reserve`, currency,
    entries: [
      { accountId: creditsId, signedAmountMinor: 2000n, currency },
      { accountId: usageId, signedAmountMinor: -2000n, currency },
    ],
  });
  // Simulated host-calculated usage cost. No metering or AI call occurs here.
  await services.holds.commit({
    tenantId, holdId: hold.holdId, reference: `${requestId}:capture`, amountMinor: 1200n,
  });
  await services.holds.void({ tenantId, holdId: hold.holdId });
  return services.creditGrants.getBalance(tenantId, creditsId);
}
```

On an otherwise unused credit account, `remainingMinor` is `8800n` (88 demo credits).
Positive entries are debits; debiting a CREDIT-normal wallet reduces its displayed balance.
Compose `ApplicationServices` with the PostgreSQL adapter using the
[integration guide](docs/integration/README.md#embed-borecount-in-your-application).
Production orchestration must persist stable references and resource IDs, reconcile ambiguous
outcomes and recover incomplete workflows. After failed execution, void the hold; after an
ambiguous capture, retry/reconcile the same capture reference before deciding how to continue.
External execution and ledger writes do not share one database transaction.

## Why not build your own balance tables?

A balance column alone does not explain where value went. Retries, concurrent workers,
partial failures and expiring grants require a transactional history and reservation model.

- **Idempotency:** identical supported write retries reuse stable references; changed payloads
  fail explicitly rather than silently posting twice.
- **Concurrency protection:** database transactions, locks and overdraft rules protect available
  capacity. Hosts still implement deadlock/serialization retry policy.
- **Reservations:** reserve before execution, partially capture actual cost, then release the rest.
- **Credit expiration:** immutable grant lots and allocation lineage, with explicit expiration
  preview/run operations. Hosts schedule expiration; reserved capacity remains protected.
- **Transaction history:** balanced postings, bounded statements and compensating reversals
  preserve the original financial events.

See [ledger invariants](docs/product/invariants.md), [idempotency](docs/integration/idempotency.md)
and [credit grants](docs/product/credit-grants.md) for precise guarantees and constraints.

## Product boundaries and production readiness

Borecount handles the transactional ledger layer. Metering, pricing, business spending policy,
invoicing, external payments and deployment remain host application responsibilities.
It is not a complete billing platform, payment processor, usage metering system, banking
infrastructure, managed cloud service or compliance-certified product.

Packages run inside your application. Your team owns authentication, authorization, TLS,
database roles, monitoring, backups and recovery. PostgreSQL 16 is the supported persistence
model; each transaction uses one asset/currency. Packages are pre-1.0, and a breaking minor
release may require migration. High-availability characteristics and compliance certification
are outside the published benchmark scope. Validate concurrency, capacity, failure recovery and
security for your workload.
The disposable demo is not evidence of production acceptance.
See [known limitations](docs/product/limitations.md),
[deployment security](docs/integration/self-hosted-security.md) and
[versioning](docs/integration/versioning.md).

## Performance and benchmarks

The [December 2026 performance report](docs/product/performance.md) covers committed postings,
grant-backed request lifecycles, current balance and bounded statement reads on PostgreSQL 16.
It includes hardware and workload settings, reproducible commands and verified results for
history up to one million postings.

## Other supported use cases

Borecount remains a general-purpose double-entry ledger: internal wallets, marketplace splits,
authorization/capture, promotional credits, loyalty balances and baseline reconciliation.
These record application ledger events; payments, payouts and provider integrations remain
host-owned. The [demo](https://borecount.dev/console.html) retains its other guided scenarios.
See [product overview](docs/product/overview.md).

## Try Borecount: self-hosted

Start with the standalone [self-hosted example](examples/self-hosted/README.md), which consumes
published packages. You need Git, Node.js 22, Docker with Compose v2, and a running Docker engine.
PostgreSQL 16 runs in a container; no separate database installation or commercial account is needed.

```sh
git clone https://github.com/Borecount/Borecount.git
cd Borecount/examples/self-hosted
npm ci
npm run setup
npm run up
npm run check
```

`setup` generates private credentials, builds the images, applies migrations and provisions an
initial tenant. `up` starts the API at `http://127.0.0.1:8082`; `check` should print `health: OK`
and `ready: OK`. The first build needs network access to npm and container registries.

**Next: [make your first posting](docs/integration/README.md#make-your-first-posting).**
The copy-and-run example creates two USD accounts, records a $10 wallet funding event,
retries the identical request and verifies that only two entries exist and the trial balance agrees.

The example keeps its database and generated credentials between restarts. Use `npm run down`
from the same directory to stop it while retaining data. Configuration, additional tenants and
operating procedures are documented in the [example README](examples/self-hosted/README.md).

To embed the packages in your own application after trying them, follow the
[integration guide](docs/integration/README.md#embed-borecount-in-your-application).

## Develop this repository

These commands prepare the package-development database; use the self-hosted route above to try
the product and make a first posting. Repository development requires Bun 1.x and Docker.

1. Start PostgreSQL:
   `docker compose up -d`
2. Copy environment defaults:
   `cp .env.example .env`
3. Install dependencies:
   `bun install`
4. Migrate the local database:
   `bun run db:migrate`

The current schema installs from the [baseline](drizzle/0000_2026-11-09-baseline.sql) followed by two reconciliation migrations; see the [schema guide](docs/architecture/database-schema.md#migrations). Recreate existing development and test databases initialized from any earlier migration chain before running the current migration command. See the [migration policy](docs/integration/versioning.md).

## Test strategy

- `bun run test:unit` runs DB-free unit tests only.
- `bun run test:integration` requires PostgreSQL, verifies `DATABASE_URL_TEST`, resets the test database schema, runs migrations, and then runs the real-PostgreSQL integration suite serially.
- `bun run test:ci` runs the same split sequence that CI uses.
- `bun test` still runs every discovered test file, including integration tests, so only use it when the test database is available.

## Database prerequisites for tests

- Local application DB: `DATABASE_URL=postgresql://luxledger:luxledger@127.0.0.1:5432/luxledger`
- Local test DB: `DATABASE_URL_TEST=postgresql://luxledger:luxledger@127.0.0.1:5433/luxledger_test`

- To prepare only the test database schema locally:
  `bun run db:migrate:test`
- To reset the test database before rerunning integration tests:
  `bun run db:reset:test`
- Integration tests expect a real PostgreSQL instance. `docker compose up -d postgres_test` is enough when you only want the test database.

## CI strategy

- The quality job runs DB-free unit tests, both typechecks, lint, build, contract, release and packed-package checks without PostgreSQL.
- The integration job provisions PostgreSQL 16, checks connectivity, resets the ephemeral test database, runs migrations, and then runs the package integration suite.
- Pull requests must pass `OpenAPI Contract Governance`: deterministic verification fails on runtime/OpenAPI mismatch for governed contract surface.
- Local pre-push contract check: `bun run contract:verify`.

## Repository contents

- `packages/core`: domain model and application contracts.
- `packages/http`: framework-agnostic HTTP contracts and OpenAPI source.
- `packages/fastify-routes`: Fastify route registration package.
- `packages/express-routes`: Express route registration package.
- `packages/postgres-adapter`: Drizzle/PostgreSQL persistence adapter.
- `drizzle`: schema migrations shared by runnable applications.

## API contract

- OpenAPI contract governance policy (CI gating + PR/reviewer process) lives in `docs/governance/openapi-contract-governance.md`.
- [`0.2.0` release and migration notes](docs/releases/0.2.0.md).
- [`0.2.1` coordinated release-readiness notes](docs/releases/0.2.1.md).
- [`0.4.0` coordinated release notes](docs/releases/0.4.0.md).
- Full docs index: `docs/README.md`.
- See API contract: `packages/http/openapi/openapi.yaml`.

## Documentation

- [Product and architecture overview](docs/product/overview.md)
- [Ledger guarantees and invariants](docs/product/invariants.md)
- [Integrator guide](docs/integration/README.md)
- [Versioning, migrations, and publication](docs/integration/versioning.md)
- [Idempotency reference](docs/integration/idempotency.md)
- [Release policy](docs/governance/release-policy.md)
- [Database schema and field semantics](docs/architecture/database-schema.md)
- [Known limitations](docs/product/limitations.md)
- [Feature matrix](docs/product/feature-matrix.md)
- [Repository map](docs/architecture/project-map.md)
- [AI reading routes](docs/ai-context/README.md)
