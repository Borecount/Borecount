# Product overview

Borecount is embeddable financial-core infrastructure for JavaScript/TypeScript backends that need
tenant-isolated double-entry records and internal balances. It records application ledger events;
it does not move money through payment networks. Backend developers and technical teams can compose
its domain, HTTP, framework and PostgreSQL packages inside their own host.

## Distribution and versions

The source is [Borecount/Borecount](https://github.com/Borecount/Borecount), licensed under
[Apache-2.0](../../LICENSE). Five public ESM packages are declared in this checkout:

| Package | Manifest version | Purpose | Registry link |
| --- | --- | --- | --- |
| `@borecount/core` | 0.8.0 | Entities, invariants, application services and ports | [npm](https://www.npmjs.com/package/@borecount/core) |
| `@borecount/http` | 0.8.0 | DTO/schema/error contracts and OpenAPI | [npm](https://www.npmjs.com/package/@borecount/http) |
| `@borecount/fastify-routes` | 0.8.0 | Fastify framework binding | [npm](https://www.npmjs.com/package/@borecount/fastify-routes) |
| `@borecount/express-routes` | 0.8.0 | Express framework binding | [npm](https://www.npmjs.com/package/@borecount/express-routes) |
| `@borecount/postgres-adapter` | 0.8.1 | Drizzle/PostgreSQL persistence and packaged migrations | [npm](https://www.npmjs.com/package/@borecount/postgres-adapter) |

These are local manifest versions, not a live registry inventory. The private root version `0.1.0`
is not the public product compatibility line. The optional self-hosted example is private `0.8.1`.
See [public API and dependencies](../integration/public-api.md) and [release policy](../governance/release-policy.md).
There is no separate commercial edition or managed-service implementation in this repository.

Repository development uses Bun 1.x (CI pins 1.3.9) and PostgreSQL 16. Packages target Node-compatible
server runtimes; the example explicitly supports Node 22 and pins 22.15.0 in its image. Browser/edge
support and other PostgreSQL major versions are not established. See package manifests and
[example configuration](../../examples/self-hosted/CONFIGURATION.md).

## Integration choices

1. [Run the standalone self-hosted example](../../examples/self-hosted/README.md) with Node 22 and
   Docker Compose v2, then [make a first posting](../integration/README.md#make-your-first-posting).
2. Embed Fastify or Express routes and the PostgreSQL service composition in an existing backend.
3. Use core application services without HTTP, or implement the core ports for a custom backend.

The website/demo link is [borecount.dev](https://borecount.dev); its source host is maintained in
[another repository](https://github.com/Borecount/Borecount-demo). These links identify project
resources, not verified service availability or a production hosting offer.

## Value and boundaries

Balanced postings, exact retries, holds, historical reads and grant lineage address duplicate
financial effects, reservation accounting and explainable credit consumption. Integer minor units,
tenant-scoped ports and transaction composition let hosts integrate these concerns without building
a ledger from scratch. Those are technical capabilities, not measured cost savings or market demand.
The [feature matrix](./feature-matrix.md) owns capability status and evidence; the
[use-case guide](./use-cases.md) maps them to integration patterns.

The host owns identity, authorization, pricing, metering, payment providers, secrets, deployment and
operations. Multi-asset accounts do not provide mixed-asset postings or FX. Baseline reconciliation
does not settle money. There is no financial UI, period closing, managed HA or production SLO in the
packages. Consult [limitations](./limitations.md) and [production readiness](../quality/production-readiness.md)
before adopting them.

For package boundaries and request lifecycle, use [architecture](../architecture/overview.md),
[transaction flows](./transaction-flows.md), [invariants](./invariants.md) and the canonical
[OpenAPI](../../packages/http/openapi/openapi.yaml). These own the detailed technical contracts.
