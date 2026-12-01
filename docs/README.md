# Documentation index

Start with the [product overview](./product/overview.md), [feature matrix](./product/feature-matrix.md)
and [integration walkthrough](./integration/README.md). For code work use the
[repository map](./architecture/project-map.md); for an external AI agent use
[AI context](./ai-context/README.md). Current findings and evidence are dated in
[audit metadata](./ai-context/audit-metadata.md).

## Document organization

Place a document by the question it answers. Preserve one detailed owner per subject; link from
summaries and reading routes. The root contains navigation and contribution guidance.

| Directory | Owns | Boundary |
| --- | --- | --- |
| `product/` | Current capabilities, financial behavior, guarantees and integration use cases | Technical suitability does not establish market demand |
| `architecture/` | System/package structure, project maps and persisted data model | Consumer recipes belong in integration; operation steps belong in runbooks |
| `integration/` | Installation, public API, embedding and host security/authorization integration | References canonical product and schema contracts |
| `runbooks/` | Operator actions, incident handling, recovery and dated drill evidence | Behavioral guarantees belong in product, rather than masquerading as operating procedures |
| `quality/` | Tests, performance evidence, readiness, debt and audit findings | Separates measured results, potential defects and missing proof |
| `strategy/` | Technical commercialization options and future product hypotheses | Not implemented functionality, an approved roadmap or evidence of paid demand |
| `governance/` | Contract/release policy and review requirements | Rules for changing and publishing the product |
| `adr/` | Architectural decision records | Preserve their decision context and history |
| `releases/` | Version-specific historical changes and upgrade notes | Not a replacement for current installation guidance |
| `ai-context/` | Reading routes, task preparation and audit metadata | Navigation, not another technical specification |

## Canonical sources

A summary may link to another owner; detailed contracts should have one owner. Executable schema,
HTTP contracts, public barrels/manifests and tests take precedence over stale prose. Historic records
retain the meaning of their original release/date.

| Subject | Primary document | Related documents / executable authority |
| --- | --- | --- |
| Product, audience, distribution, versions, license | [Overview](./product/overview.md) | Root README; package manifests; [limitations](./product/limitations.md) |
| Capability status and proof locations | [Feature matrix](./product/feature-matrix.md) | [Use cases](./product/use-cases.md), OpenAPI and mapped tests |
| Business integration patterns | [Use cases](./product/use-cases.md) | First posting, grant guide, feature matrix |
| Commercial engineering options | [Technical feasibility](strategy/commercial-potential.md) | Use cases and readiness; no market-demand evidence |
| Architecture and package boundaries | [Architecture](./architecture/overview.md) | [ADR 0001](./adr/0001-tenant-assets.md), root/package AGENTS |
| File/symbol/test locations | [Project map](./architecture/project-map.md) | Core, HTTP/framework, PostgreSQL and support submaps |
| Financial semantics and guarantee layers | [Invariants](./product/invariants.md) | Core/domain and real-DB tests; security guide |
| Signed balances and overdraft | [Available balance](product/available-balance.md) | Invariants and schema |
| Historical balance/time/pagination guarantees | [Snapshots](./product/snapshot-guarantees.md) | Invariants, balance convention and schema |
| Grant semantics and lineage | [Credit grants](./product/credit-grants.md) | [Write flows](./product/transaction-flows.md), expiration runbook and snapshot guarantees |
| Financial write-path diagrams | [Transaction flows](./product/transaction-flows.md) | Architecture, grants, transaction/hold repositories |
| Package API, exports and composition | [Public API](./integration/public-api.md) | [Declaration reference](./integration/public-api-reference.md), package READMEs, manifests/barrels |
| HTTP fields, paths and statuses | [Canonical OpenAPI](../packages/http/openapi/openapi.yaml) | HTTP runtime contracts, [governance](./governance/openapi-contract-governance.md) |
| Trial / first successful posting | [Integration walkthrough](./integration/README.md) | Root README; self-hosted README; [DX assessment](./integration/developer-experience.md) |
| Standalone setup and routine commands | [Self-hosted README](../examples/self-hosted/README.md) | [Configuration](../examples/self-hosted/CONFIGURATION.md), [historical verification](../examples/self-hosted/VERIFICATION.md) |
| Retry identity for each command | [Idempotency](./integration/idempotency.md) | Invariants and operation tests |
| DB columns, relationships, keys and migrations | [Schema guide](architecture/database-schema.md) | Drizzle schema, SQL chain and asset ADR |
| Tenant/RLS/database security | [Security baseline](./integration/self-hosted-security.md) | Opt-in SQL overlay and host configuration |
| Trusted adjustment actor authorization | [Adjustment integration](./integration/adjustment-authorization.md) | HTTP route-core, adapter parity and host policy |
| Compatibility / migration adoption | [Versioning](./integration/versioning.md) | [Release policy](./governance/release-policy.md), versioned notes |
| Testing, CI and coverage limitations | [Testing](./quality/testing.md) | CI/release/standalone workflows, source maps |
| Capacity and scaling evidence | [Performance](./quality/performance.md) | Profiling script and dated recovery measurements |
| Production acceptance gaps | [Readiness](./quality/production-readiness.md) | Security, operations/recovery runbooks and debt |
| Current debt / potential defects | [Technical debt](./quality/technical-debt.md) | Source links, testing and readiness |
| Documentation inventory / consolidation | [Documentation audit](./quality/documentation-audit.md) | This ownership table and audit metadata |
| Contribution and task workflow | [Contributing](./contributing.md) | [AGENTS](../AGENTS.md), local package instructions and skill files |
| AI reading routes / task preparation | [AI context](./ai-context/README.md) | [Codex task guide](./ai-context/codex-task-guide.md), metadata and source maps |

## Architecture maps

- [Map index and annotated tree](./architecture/project-map.md)
- [Core files, declarations and tests](./architecture/project-map-core.md)
- [HTTP and framework files, declarations and tests](./architecture/project-map-http.md)
- [PostgreSQL files, declarations and tests](./architecture/project-map-postgres.md)
- [Standalone host, migration, CI and tooling files](./architecture/project-map-support.md)

## Operating procedures

| Operation | Canonical runbook |
| --- | --- |
| Bootstrap/key lifecycle and auth incidents | [Operations/auth](./runbooks/operations-auth-mvp.md) |
| JWT planned/emergency rotation | [Key rotation](./runbooks/jwt-key-rotation.md) |
| Request metrics/logs and alert examples | [Observability](./runbooks/observability-mvp.md) |
| Backdating and atomic bulk | [Posting operations](./runbooks/backdated-bulk-posting.md) |
| Credit grant expiration workers | [Expiration](./runbooks/credit-grant-expiration.md) |
| External-record matching and recovery | [Baseline reconciliation](./runbooks/baseline-reconciliation.md) |
| Whole-DB backup and isolated verified restore | [Portable recovery](./runbooks/portable-backup-restore.md) |
| Dated recovery measurements | [Portable drill evidence](./runbooks/portable-backup-evidence.md) |
| Earlier fixed-name local drill | [Historical MVP drill](./runbooks/backup-restore-drill-mvp.md) |

Auth/JWT/observability runbooks describe a host operational profile. They do not install middleware
or endpoints in the reusable packages. The standalone example supplies a local implementation;
commands for the separate reference demo must run in its own checkout.

## Historical release records

Retain old names and migration descriptions as history. Use current versioning/schema docs for a
new installation; old chains are not instructions to overwrite the current baseline.

- [Changelog](../CHANGELOG.md)
- [0.2.0](./releases/0.2.0.md), [0.2.1](./releases/0.2.1.md), [0.3.0](./releases/0.3.0.md)
- [0.4.0](./releases/0.4.0.md), [0.5.0](./releases/0.5.0.md), [0.6.0](./releases/0.6.0.md)
- [0.7.0](./releases/0.7.0.md), [0.8.0](./releases/0.8.0.md), [postgres-adapter 0.8.1](./releases/postgres-adapter-0.8.1.md)

## Governance and audit

- [Release policy](./governance/release-policy.md)
- [OpenAPI contract governance](./governance/openapi-contract-governance.md)
- [Governance gap analysis and scope](./governance/openapi-contract-governance-gap-analysis.md)
- [Documentation audit](./quality/documentation-audit.md)
- [Audit metadata and verification limits](./ai-context/audit-metadata.md)
