# Repository map

This is the canonical navigation index for the audited checkout. Read the [architecture](./overview.md)
for boundaries and the detailed maps for every eligible tracked source/test/support file. No source
code is copied into this documentation. Export lists describe declarations; the API-boundary column
identifies symbols reachable from supported npm entry points.

## Annotated tree

```text
Borecount/
├── packages/                         Five distributable ESM packages
│   ├── core/src/                     Domain and persistence-neutral application contracts
│   │   ├── account/                  Natural sides, overdraft and availability
│   │   ├── api-key/                  Credential generation/hash and key contracts
│   │   ├── application/              Inputs/results, repository ports, filters and unit of work
│   │   │   └── services/             Eleven resource-focused application services
│   │   ├── base/                     IDs, UUIDs, bigint money, JSON, result and clock
│   │   ├── credit-grant/             Capacity invariants
│   │   ├── entry/                    Signed posting legs and entry validation
│   │   ├── errors/                   Shared safe domain/application error catalogue
│   │   ├── ledger/                   Book identity and filters
│   │   ├── reconciliation/           Deterministic matching and its contracts
│   │   ├── tenant/                   Tenant contracts and trusted provisioning policy
│   │   ├── transaction/use-cases/    Posting validation use case, command and result
│   │   └── utils/                    Fail-fast helper
│   ├── http/                         Framework-neutral transport layer
│   │   ├── openapi/                  Canonical OpenAPI YAML
│   │   └── src/
│   │       ├── contracts/            Runtime schemas and inferred DTO types
│   │       ├── mappers/              Core results to safe wire representation
│   │       ├── query/                Pagination and typed where parsing
│   │       └── test/                 Shared contract harness and architecture guards
│   ├── fastify-routes/src/           Framework binding; no host bootstrap
│   │   ├── routes/                  Resource handlers
│   │   ├── routing/                 Internal route wrappers
│   │   └── errors/                  Framework validation and safe error response
│   ├── express-routes/src/           Framework binding and cross-adapter parity tests
│   │   ├── routes/                  Resource registration functions
│   │   ├── request/                 Context/role checks and AJV validation
│   │   ├── query/                   Framework pagination parsing
│   │   └── errors/                  Safe handler wrappers
│   └── postgres-adapter/src/         Schema/client, composition and persistence
│       ├── repositories/            Resource SQL, projections, FEFO and locking helpers
│       ├── mappers/                 Rows to domain entities/read models
│       └── unit-of-work/            Bind existing transaction to services and provisioning
├── packages/*/test/integration/      Real-PostgreSQL tests (core, Express, adapter)
├── drizzle/                          Baseline and two forward migrations; generated metadata
├── examples/
│   ├── security/                    Opt-in host least-privilege SQL overlay
│   └── self-hosted/                 Standalone published-package consumer
│       ├── src/api/                 Auth, error privacy, metrics, rate/resource limits
│       ├── src/utils/               Host configuration parsing
│       ├── scripts/                 Setup, installation, migration, tenant and recovery CLI
│       ├── deploy/                  Database roles, grants, TLS ingress and init
│       │   └── upstream/            Pinned public security/recovery SQL plus provenance/license
│       └── tests/                   Node unit, native lifecycle and Compose drills
├── scripts/                          Build/release, DB/recovery, profiling and agent helpers
├── .github/
│   ├── workflows/                   Package CI, gated release, standalone consumer CI
│   ├── scripts/                     Contract-governance wrapper
│   └── pull_request_template.md     Review checklist
├── .agents/                         Repository workflow skills and shared helper reference
└── docs/                            Navigation and contribution guidance at root
    ├── product/                     Current capabilities and financial behavior/guarantees
    ├── architecture/                Structure, source maps and database-schema reference
    ├── integration/                 Consumer API, installation and embedding guides
    ├── runbooks/                    Operator actions, incidents and recovery evidence
    ├── quality/                     Tests, performance, readiness, debt and audits
    ├── strategy/                    Noncommitted commercialization options and hypotheses
    ├── governance/                  Contract and release policies
    ├── adr/                         Preserved architecture decisions
    ├── releases/                    Historical version and upgrade records
    └── ai-context/                  AI reading routes, task guide and audit metadata
```

Tests colocated under `src/` are listed next to implementation in the detailed maps. Fixtures are
inline in suites, in `repository-test-support.ts`, and in `portable-drill-fixture.ts`; no independent
fixtures package or generated SDK is present. Configuration files, SQL and build scripts appear in
the support map. Each package's manifest, README, AGENTS and declaration-build config is included.

## Detailed maps

| Area | Contents and relationships |
| --- | --- |
| [Core](./project-map-core.md) | Every domain/application source, public declaration and unit/integration test |
| [HTTP and frameworks](./project-map-http.md) | Schemas, DTOs, mappers, route classes/functions, error/query helpers, contract/parity tests |
| [PostgreSQL](./project-map-postgres.md) | Client/schema, unit of work, repositories, SQL helpers/mappers and integration tests |
| [Host and tooling](./project-map-support.md) | Every standalone host file, deployment artifact, migration SQL, script, CI/config/license/lock file |
| [Documentation inventory](../quality/documentation-audit.md) | Every pre-audit Markdown document, purpose, audience, consistency and canonical owner |
| [AI entry point](../ai-context/README.md) | Reading routes and task preparation, including `.agents` skill roles |

## Exclusions and completeness

The file inventory uses Git-tracked paths, excluding dependencies, caches, generated `dist`/build
artifacts, temporary directories, logs, private environment files, `.codex`, `.gokin`, `ll-old` and
`.idea`. The tracked `.env.example` is eligible as a public setup template. Generated Drizzle snapshot
JSON and its journal are not expanded into the map: the journal orders the SQL files, snapshots feed
migration generation, and neither replaces the schema guide. Lockfiles are identified but their
resolved dependency trees are not reproduced. `.git` internals, attachments and untracked private
files are excluded. The audit did not modify any runtime/configuration/migration/test source.

Directory groupings are navigational modules, not claims of independent deployability. See
[audit metadata](../ai-context/audit-metadata.md) for exact baseline and inventory counts. Relocated original documents are recorded under their original names with links to the current
owners in the documentation inventory; the empty GOKIN scaffold was removed after user review.
New audit documents are navigated by [docs/README](../README.md) and are outside the pre-audit inventory.
