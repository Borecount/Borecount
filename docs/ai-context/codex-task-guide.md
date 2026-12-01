# Preparing a Codex task

Use this navigation table to prepare a precise specification from the documentation bundle. Paths
are relative to the repository root and identify source evidence, not files embedded in the ZIP.
Read [root instructions](../../AGENTS.md) and the affected package instructions before implementation.
[The project map](../architecture/project-map.md) owns individual file/symbol details.

| Task type | Files and modules to inspect | Related tests | Invariants | Risks |
| --- | --- | --- | --- | --- |
| Change public API | `packages/*/package.json`, `src/index.ts`/subpath barrels/build configs; `http/src/contracts`, `openapi/openapi.yaml`; both route modules | HTTP public-api/contract/boundary tests; Express drift/parity; pack verification | Runtime DTO/OpenAPI/status/error parity; supported exports and compatible versions | Breaking custom ports/deep imports, leaking private fields, mismatched ESM declarations |
| Add financial operation | `core/src/application/types.ts`, `repositories.interface.ts`, affected service/domain; PostgreSQL resource repository; HTTP mapper/contracts/routes | Core positive/negative invariants, posting/hold/grant/adjustment IT, parity/contract | Balanced same-tenant/ledger/asset entries, explicit transaction, exact retry, immutable compensation | Double posting, partial writes, grant attribution, lock inversion and cumulative overflow |
| Change DB schema | `postgres-adapter/src/schema.ts`, `drizzle.config.ts`, generated `drizzle` chain; DB guide, migration policy | Baseline-migration/asset/security IT; migration/restore and released-data upgrade test | Tenant-safe FKs/keys, exact histories, append-only published SQL, no soft deletes | Blocking DDL, old data incompatibility, independent host journal conflicts; generate migration, never hand-edit SQL |
| Change business logic | Core domain and application services/ports; matching PostgreSQL debt areas | Domain/service tests and real DB acceptance for persistence effects | Explicit inputs, deterministic policy, core ownership, safe error types | Extending adapter-owned policy debt, behavior drift without transport/schema changes |
| Fix concurrent transactions | `account-mutation-lock.ts`, transaction/hold/grant/adjustment repositories, `client.ts`, unit of work | Available-balance/grant-hardening/adjustment/provisioning IT; add controlled interleaving | Nonnegative required capacity, stable lock hierarchy, full rollback, retry identity | Deadlocks across bulk items/host locks; no global serializable/retry promise |
| Change idempotency | Transaction payload comparator, metadata normalizer, holds/grants/adjustments, `core/tenant/provisioning.ts`; retry guide | Exact/conflicting/concurrent replay IT; core provisioning and metadata tests | Tenant/reference uniqueness, entry multiset multiplicity, JSON equality, omitted effective time | Ambiguous commit, scope reuse, partial correction and host side-effect duplicates |
| Add integration | Public API guide, core ports, adapter unit of work, host example; ADR/assets | Host synthetic workflow plus core/DB/contract gates as applicable | Public imports, one explicit transaction for shared DB effects, trusted tenant scope | Remote effects cannot share SQL commit; provider retries/outbox and currency mapping remain host policy |
| Change authorization | Core API-key service, HTTP route-core, both adjustment routes, host auth hooks, security overlay | Core API-key tests, parity denial/actor tests, security-baseline IT, composed host canaries | Authenticate before trusted context; authorize retries; no key hash/raw secret leak | Spoofed tenant/actor, false opt-out, unsafe role membership, logs exposing diagnostics |
| Update documentation | Canonical owner in docs index, relevant implementation/tests, inventory/map/metadata | Relative path/anchor validation, `git diff --check`; review archive transformations if redistributed | Single source of truth; distinguish facts/history/proposals and execution limits | Stale source snapshot, orphaned links, accidental rewriting of release history |
| Create demonstration host | `examples/self-hosted/src`, independent manifest/lock/deploy/tests; external reference demo is separate | Host unit/native/Compose, log privacy, authentication/revocation/readiness/shutdown | Host owns identity/config/limits/operations; use public exports, isolated synthetic data | Accidentally shipping demo reset/sandbox behavior, operator credentials in request process, misleading readiness claims |
| Publish packages | Release policy; package manifests/exports/barrels/build scripts; `release-readiness.ts`, `publish-release.ts`, release workflow | Unit/type/lint/contract, integration, build/pack/release/migration gates | Same major.minor; exact immutable tarballs; provenance and controlled main-only publication | Publishing unverified bytes, mixed compatibility lines, altered historical migrations; publication requires explicit authorization |

## Specification template

1. **Baseline:** audited commit/branch, relevant document section and exact implementation paths.
   Say when the repository is unavailable or the task will run on a newer revision.
2. **Problem:** observable trigger, present behavior, desired behavior and affected audience.
3. **Scope:** owned packages/files, explicit non-goals and authorization. A docs-only task must not
   change code, tests, migrations, manifests, dependencies or runtime config.
4. **Contract:** command/response/error changes, amount/time/asset semantics, compatibility and
   migration requirements. Use [OpenAPI](../../packages/http/openapi/openapi.yaml) for wire fields
   and [public API](../integration/public-api.md) for service/port names.
5. **Acceptance criteria:** label AC1…ACn with observable positive and rejection outcomes. For writes,
   cover rollback, tenant isolation, identical/conflicting retries and concurrent callers where relevant.
6. **Verification:** map each criterion to the exact existing suite or proposed test layer. Include
   a dedicated disposable target prerequisite for DB work and the applicable root verification gates.
7. **Open decisions:** separate confirmed requirements from hypotheses and proposals. Do not call
   a task implementation-ready while an unresolved accounting/authorization decision blocks correctness.
8. **Handoff:** changed behavior/files, actual commands/results, risks and remaining acceptance gaps.
   Do not imply a commit, push, deployment or issue-status change that was not authorized and performed.

External agents can use [feature status](../product/feature-matrix.md), [source maps](../architecture/project-map.md),
[guarantees](../product/invariants.md), [debt](../quality/technical-debt.md) and
[audit limits](./audit-metadata.md) to name a bounded task without copying code into the bundle.
Resolve evolving source facts against the stated commit before implementation. No instruction here
resumes paused product development or authorizes any commercialization proposal.
