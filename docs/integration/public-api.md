# Public package API

This guide is the canonical package API navigation and composition reference. It does not duplicate
OpenAPI: exact wire schemas, paths, statuses and security declarations live in
[`packages/http/openapi/openapi.yaml`](../../packages/http/openapi/openapi.yaml), with executable
schemas in [`http/src/contracts`](../../packages/http/src/contracts/index.ts). The
[product overview](../product/overview.md#distribution-and-versions) owns the version table;
[release policy](../governance/release-policy.md) owns compatibility rules.

## Runtime and dependency contract

All five packages publish ESM JavaScript and TypeScript declarations. Builds use `--target=node`;
core's crypto/UUID helpers require `node:crypto`. Bun is used for workspace development and CI;
Node-compatible package consumption is tested by packed-artifact checks. Node 22 is the explicit
standalone-example runtime. The manifests do not declare an engines-based minimum Node version for
the public packages; do not infer support for every Node version. PostgreSQL 16 is the documented
and CI-tested persistence major. Browser/edge environments and other databases are unsupported here.

| Package | Direct runtime dependencies in its manifest | Supported boundary |
| --- | --- | --- |
| core | None external | Domain entities, services, ports, typed inputs/results/errors |
| http | core `^0.8.0` | Runtime JSON schemas, inferred DTOs, query parsing and safe mapping |
| fastify-routes | core/http `^0.8.0`, Fastify `^5.10.0` | `registerLedgerAdapter(server, services, options)` and framework-bound options |
| express-routes | core/http `^0.8.0`, Express `^5.1.0`, AJV `^8.17.1`, ajv-formats `^3.0.1` | Registration, framework request-context types and parser option |
| postgres-adapter | core `^0.8.0`, Drizzle ORM `^0.45.2`, postgres `^3.4.8`, safe-stable-stringify `^2.5.0` | Services/client/repositories/schema, tenant provisioning and transaction composition |

Root workspace dependencies are development composition, not additional dependencies of core.
The standalone example pins its own exact versions in [its manifest](../../examples/self-hosted/package.json).

## Supported exports

The following subpaths come from each package's `exports`; source files and arbitrary deep paths
are not supported imports. Detailed symbol inventories and public/internal classifications are in
the [source maps](../architecture/project-map.md#detailed-maps).

| Package | Declared subpaths | Main public symbols and contracts |
| --- | --- | --- |
| core | `.`, `account`, `api-key`, `application`, `base`, `credit-grant`, `entry`, `ledger`, `reconciliation`, `tenant`, `transaction`, `utils`, `errors` | Entities/IDs/Money, `CreateTransactionUseCase`, eleven application services and repository ports, filter/query/result types, grant policy, provisioning, shared errors |
| http | `.`, `errors`, `contracts`, `query/pagination`, `mappers`, `validation-utils`, `route-core`, `route-specs`, `test/harness`, `openapi/openapi.yaml` | Runtime schemas and DTOs, `toHttpErrorPayload`, pagination/filter parsing, response mappers, `LedgerAdapterOptions`, `createContractHarness` |
| fastify-routes | `.` | `registerLedgerAdapter`, `LedgerAdapterOptions`; importing augments Fastify request context |
| express-routes | `.` | `registerLedgerAdapter`, `LedgerAdapterOptions`, `RequestContext`, `RequestWithContext` |
| postgres-adapter | `.`, `schema`, `drizzle-config`, `migrations` | `createDbClient`, `createApplicationServices` and per-service factories, exported repository classes, `createUnitOfWork`, `PostgresUnitOfWork`, `createTenantProvisioningService`, schema tables/enums, `borecountDrizzleSchemaPath`, `borecountMigrationsPath` |

Errors are intentionally imported from `@borecount/core/errors`, not the root barrel. The root
core barrel re-exports only `ApiKeyService` and `LedgerService` from application services; use
`@borecount/core/application` for the complete service surface. The validating
`CreateTransactionUseCase.execute` returns a summary and does not write to storage.
`base.UnitOfWork` is a low-level abstraction; normal host composition uses the application unit of
work and PostgreSQL implementation. Internal `createUnitOfWorkContext`, query helpers, row mappers
and route classes have no independent npm export.

## Inputs, outputs and service methods

All application service constructors receive the corresponding core repository port. They return
Promises and propagate safe domain/application failures. Tenant-scoped commands carry `tenantId`;
key-management methods derive scope from the authenticated actor. Core money uses `bigint` and time
uses `Date`; HTTP maps them to decimal strings and ISO timestamps. Never convert large amounts to
JavaScript `number`. The full field contracts are owned by
[`application/types.ts`](../../packages/core/src/application/types.ts),
[`repositories.interface.ts`](../../packages/core/src/application/repositories.interface.ts), domain
input files and generated package declarations. The method reference below records input/output
signatures without creating a second validation specification.

### Primary command shapes

| Contract | Required inputs | Optional inputs / output |
| --- | --- | --- |
| `CreateTransactionInput` | tenantId, ledgerId, reference, currency, entries of accountId/signedAmountMinor/currency | description, metadata, effectiveAt; result transactionId/created |
| `CreateAccountInput` | tenantId, ledgerId, name, side, currency | code, assetId, overdraftPolicy, grantEnabled; returns `AccountEntity` |
| `CreateCreditGrantInput` | tenantId, ledgerId, accountId, fundingAccountId, reference, amountMinor | externalReference, expiresAt; result grant/created |
| `CreateHoldInput` | tenantId, ledgerId, reference, currency, entries | description; result holdId/state/created |
| `CommitHoldInput` | tenantId, holdId, reference | amountMinor (omit for full remainder); result holdId/transactionId/state/created |
| `CreateAdjustmentInput` | tenantId, ledgerId, accountId, offsetAccountId, reference, amountMinor, description, reasonCode, actorId | attributes; result transactionId/created |
| `AccountStatementQuery` | tenantId, accountId, from, asOf, limit | cursor; result accountId/assetId/from/asOf/opening/closing/data/nextCursor |
| `CreditLotStatementQuery` | Same required range and pagination fields | grantId, cursor; operational credit statement result |
| `PaginationQuery<Policy>` | tenantId, limit | cursor, typed where; result data/nextCursor |
| `ProvisionTenantInput` | lowercase UUIDv7 tenantId, tenantName, keyName, role, retained rawApiKey | result created/tenantId/key; no stored raw secret returned |

Persisted entity/read fields and every subsidiary query/result interface are indexed by file in the
[core source map](../architecture/project-map-core.md). HTTP DTO type names are inferred from the
same runtime schemas listed in the [HTTP map](../architecture/project-map-http.md), not separately
maintained interfaces. Raw reconciliation payloads and key hashes are deliberately omitted by safe
HTTP mappers.

## Composition example

Run after applying the packaged migrations and [security overlay](./self-hosted-security.md), with
an existing provisioned tenant. This uses only public exports and performs no implicit migration.
The host must obtain the runtime connection string and tenant ID securely; no secret is embedded here.
Use a fresh `BORECOUNT_REFERENCE` for a new event and retain it for retries.

```ts
import { createDbClient, createApplicationServices } from '@borecount/postgres-adapter';
import { isDomainError } from '@borecount/core/errors';

const tenantId = process.env.BORECOUNT_TENANT_ID;
const databaseUrl = process.env.DATABASE_URL;
const reference = process.env.BORECOUNT_REFERENCE;
if (!tenantId || !databaseUrl || !reference) throw new Error('Explicit host inputs are required');
const client = createDbClient({ databaseUrl });
const services = createApplicationServices(client);
try {
  // Provision a registered asset once; creation itself is not an idempotent command.
  const assets = await services.assets.list({ tenantId, limit: 1, where: { code: { eq: 'USD' } } });
  if (assets.data.length === 0) await services.assets.create({ tenantId, code: 'USD', scale: 2 });
  else if (assets.data[0].scale !== 2) throw new Error('Unexpected USD scale');
  const ledger = await services.ledgers.create({ tenantId, name: 'Example wallet' });
  const clearing = await services.accounts.create({
    tenantId, ledgerId: ledger.id, name: 'Clearing', currency: 'USD',
    side: 'DEBIT', overdraftPolicy: 'DISALLOW',
  });
  const wallet = await services.accounts.create({
    tenantId, ledgerId: ledger.id, name: 'Wallet', currency: 'USD',
    side: 'CREDIT', overdraftPolicy: 'DISALLOW',
  });
  const command = {
    tenantId, ledgerId: ledger.id, reference, currency: 'USD',
    entries: [
      { accountId: clearing.id, signedAmountMinor: 1000n, currency: 'USD' },
      { accountId: wallet.id, signedAmountMinor: -1000n, currency: 'USD' },
    ],
  };
  const first = await services.transactions.create(command);
  const retry = await services.transactions.create(command);
  if (!first.created || retry.created || first.transactionId !== retry.transactionId) {
    throw new Error('Unexpected replay result');
  }
} catch (error) {
  if (isDomainError(error)) console.error(error.code); // Host decides safe reporting/retry policy.
  throw error;
} finally {
  await client.sql.end({ timeout: 5 });
}
```

This setup example creates a new ledger/accounts on each run; only the final posting retry is
idempotent. Do not restart the whole setup with a reused reference after an ambiguous result.
For copy-and-run HTTP usage and its expected output, use the existing
[first-posting walkthrough](./README.md#make-your-first-posting). For framework registration, use
[Fastify](../../packages/fastify-routes/README.md) or [Express](../../packages/express-routes/README.md)
and supply the explicit [adjustment authorization option](./adjustment-authorization.md).

## Configuration, errors and events

`createDbClient` accepts `databaseUrl`, `max`, `idleTimeoutSeconds`, `connectTimeoutSeconds` and
optional `hostSchema`. Defaults/environment ownership are documented in the
[adapter README](../../packages/postgres-adapter/README.md#configuration). Close the returned
`sql` pool during host shutdown. `createApplicationServices(runtime, lookup?)` can use a separate
credential lookup connection; authenticate before entering a tenant unit of work.
Core and HTTP do not read host runtime configuration. JWT, HTTP body parsing, port, rate limits
and shutdown belong to the [host profile](../../examples/self-hosted/CONFIGURATION.md).

`DomainError` and validated brand guards live in core/errors. Missing resources, invalid inputs,
conflicting references, overdraft, hold lifecycle, reserved capacity and authorization have explicit
error classes. [`toHttpErrorPayload`](../../packages/http/src/errors.ts) returns
`{ statusCode, headers?, body }`; unknown/database failures become safe generic 500 responses.
413/429 contracts do not install resource controls. Caller-visible status/details are defined by
OpenAPI and the error catalogue; do not branch on driver error messages.

Journal entries, hold transitions, balance snapshot event types and credit lineage kinds are
persisted event records. They do not imply an SDK emitter, webhook, streaming API, or delivery
retry guarantee. Use a host outbox within `createUnitOfWork` when external delivery is required.

## Stability and custom implementations

The current pre-1.0 API has breaking minor releases; patches share `major.minor` compatibility.
Exported TypeScript ports and persisted schema are part of the public contract. Custom repositories
must preserve tenant scoping, typed-filter validation, scoped cursor semantics and atomic retry
behavior; extending a required port method can break consumers even without HTTP changes.
See [versioning](./versioning.md), [release notes](../README.md#historical-release-records) and
[contract governance](../governance/openapi-contract-governance.md). The reference below is a snapshot;
the linked declarations and shipped package types remain authoritative after future code changes.

## Complete declaration reference

The [public declaration reference](./public-api-reference.md) lists every resolved exported
declaration from the TypeScript entry points, including classes/methods, function inputs/results,
interface fields and type aliases. It is an audit snapshot without implementation bodies.
Manifest-only assets such as OpenAPI and the migration directory remain described above.
