# Testing and verification

This page owns test-layer navigation, CI gates and coverage limits. Current audit execution results
live in [audit metadata](../ai-context/audit-metadata.md); old drill reports remain dated evidence.
A named test is source evidence, not a current pass. The [feature matrix](../product/feature-matrix.md)
connects capabilities to suites; the [project maps](../architecture/project-map.md) list every test file.

## Layers and safe commands

| Layer | Command / source | Establishes | Limits |
| --- | --- | --- | --- |
| DB-free unit | `bun run test:unit`; colocated package tests and script tests | Domain positive/negative cases, service validation, filters, metadata, safe errors and release logic | Does not establish PostgreSQL locking/RLS or deployed host behavior |
| Domain invariants | `core/src/transaction/*.test.ts`, transaction use-case, account availability, grant policy, reconciliation matcher | Balanced/nonzero/same-scope decisions, bigint policies, deterministic matching | Do not mock the core domain behavior being tested |
| Real persistence | `bun run test:integration` | Guarded target check, schema reset/migrate, serial PostgreSQL suites | Destructive to selected test target; verify actual endpoint/port/database before running |
| Concurrency | Adapter `available-balance`, `grant-hardening`, `adjustments`, `tenant-provisioning` integration files | Explicit competing-write and exact/conflicting replay scenarios | No exhaustive schedule exploration or universal deadlock proof |
| HTTP contract | `bun run contract:verify` | Runtime/OpenAPI consistency for governed surface; Express drift checks | Not a full end-to-end auth/security/DB acceptance test |
| Framework parity | `bun test packages/express-routes/src/parity.test.ts` | Shared endpoint behavior via Fastify and Express | Service harness is not proof of database atomicity |
| HTTP with DB | `packages/express-routes/test/integration/assets-http.integration.test.ts` | Asset routes under real persistence and tenant roles | Narrower than the whole API surface |
| Host lifecycle | In example: `npm test`, `npm run test:lifecycle`, `npm run test:compose` | Node unit checks; native and container installation/provision/auth/post/recovery/shutdown scenarios | Own npm lock and dependencies; synthetic local installation, not production |
| Static typing / lint | `bun run typecheck`, `bun run typecheck:test`, `bun run lint` | Main TS, tests/scripts TS and Biome checks | Root lint does not cover all host/scripts; example has its own typecheck |
| Build and artifacts | `bun run build:packages`, `bun run pack:verify` | ESM/declarations, declared exports, packaged SQL/journal and clean consumer smoke checks | Generates artifacts; not needed for prose-only validation |
| Release metadata | `bun run release:verify` | Compatible major/minor, dependency ranges, notes, exports, OpenAPI version | Does not itself publish or verify a deployed service |
| Migrations / recovery | `bun run migration:verify`, `bun run scripts/portable-drill.ts` | Clean SQL install, logical dump/restore; separate isolated-cluster recovery drill | Clean install/restore is not every released-data upgrade |

Before DB suites, verify a dedicated disposable target. The default is `luxledger_test` on
127.0.0.1:5433, separate from local application data. A database name containing `test` is only a
guard, not authorization to reset it. Run suites sharing one DB sequentially. Do not run unrestricted
`bun test` for a DB-free audit: it also discovers integration tests. Bun's `--no-env-file` can disable
automatic private environment loading during explicitly DB-free checks.

## Test/module evidence

- Accounts, posting, balances and assets: core entity/use-case/availability tests plus adapter
  account, posting, query, balance and asset-model integration suites.
- Holds, grant capacity, expiry, refund and lineage: core hold/grant policy tests plus adapter
  `available-balance`, `hold-reads`, `credit-grants`, `credit-grant-queries` and `grant-hardening` suites.
- Reversal/correction and immutable metadata: dedicated transaction reversal/correction/metadata
  integration suites plus DB-free JSON metadata tests.
- Statements: core statement-service tests and `statements.integration.test.ts`; account and credit
  statements have different clocks and share no frozen multi-request snapshot.
- Reconciliation: core matcher tests and adapter/core `ledger-service.integration.test.ts`, including
  history, persisted matching-rule IDs and result reads. No external settlement-network integration is implied.
- Tenant provisioning, unit of work and privilege separation: core provisioning/API-key tests plus
  adapter tenant-provisioning/unit-of-work/security-baseline integration suites.
- Public boundaries and errors: HTTP dependency/boundary/public-api/contract suites, both adapter
  parity, adapter client/error-privacy tests, host lifecycle canary scenarios.
- Operator/release tools: portable-backup, release-readiness, publish-release and Python helper tests;
  shell artifact checks and isolated drill scripts complement them.

## CI/CD ownership

[Package CI](../../.github/workflows/ci.yml) has branch-name, quality/release-readiness, PostgreSQL
integration and pull-request OpenAPI-governance jobs. Quality runs unit tests, lint, both typechecks,
build, contract, release metadata and packed-consumer verification. Integration provisions PostgreSQL
16, resets/migrates the dedicated target, runs integration files serially and verifies migration/restore.

[Release](../../.github/workflows/release.yml) is manually dispatched from main. It verifies artifacts
and DB behavior before optional OIDC/provenance publication. This audit does not run publication.
[Standalone CI](../../.github/workflows/self-hosted-example.yml) is path-filtered to the example and
its workflow, installs from its npm lock and runs type/unit/native/Compose checks. Package publication
does not deploy the external demo. Repository configuration does not establish actual GitHub branch
protection or the latest remote job outcome; those were not queried.

## Coverage gaps

No line/branch coverage percentage or enforced coverage threshold is configured in the inspected
scripts/workflows. Test counts are not a coverage metric. No production load/soak result, formal
ledger proof, fuzz/property-suite guarantee, external penetration test or failover certification was
established. Important follow-ups include coherent statement responses during concurrent writes,
whole-bulk/host lock inversions, accumulated bigint overflow, realistic reconciliation volumes and
cross-system payment/outbox recovery. See the [debt register](./technical-debt.md).

For documentation-only changes, the required repository gate is `git diff --check` plus factual
verification. This audit additionally checks links/anchors, map coverage, declared API references,
example syntax/types and ZIP contents. These checks do not require resetting a database or installing
dependencies. They do not replace the code acceptance gates when source changes resume.
