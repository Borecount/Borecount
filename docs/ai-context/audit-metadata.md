# Audit metadata

## Baseline and scope

- Audit date: **2026-11-30**, user timezone Europe/Madrid.
- Branch: `codex/LL-132-self-hosted-quickstart` (existing branch, retained; no new issue/branch invented).
- HEAD: `c203ba80071ba68901c55a8ed27f8caebfb074b6`.
- Initial `git status --short`: clean. The resulting working tree contains this audit's documentation
  edits, relocated Markdown and the removal of an empty instruction scaffold only. No source, test, manifest, lockfile, migration or application/CI
  configuration was changed. No commit/push, dependency install, publication or deployment occurred.
- Manifest versions: core/http/Fastify/Express **0.8.0**, PostgreSQL adapter **0.8.1**;
  private root **0.1.0**, private standalone example **0.8.1**, OpenAPI **0.8.0**.
- Inventory: **421 tracked files**, including **61 original Markdown documents** and **320
  source/test/script/SQL files**. Text inspection/indexing covered **419** files; the two lockfiles
  were identified without reproducing their resolution trees. These counts exclude newly created
  audit documents. They are inventory/static-inspection counts, not a line-by-line code-review claim.
- Module counting convention: **45 directories containing non-test TS/MJS/Python/shell sources**;
  these are navigational implementation groups, not 45 independent packages or business modules.
  There are **5 public packages**, **11 application service classes**, **19 baseline SQL tables**,
  **25 real-PostgreSQL integration test files**, **38 package unit test files**, and **74 test/fixture
  paths** under the file-classification rule used by the source map.

## Documentation structure review

After the initial audit, the user requested correcting document placement instead of treating
unchanged paths as a virtue. Three original documents were relocated: available-balance and
snapshot guarantees into product, database-schema into architecture. The newly authored commercial
feasibility document moved from product into strategy, separating future options from current
behavior. Full document text was compared with the initial bundle after normalizing link targets;
all four moves preserved content. Incoming and outgoing links were updated.

The empty `GOKIN.md` instruction scaffold was removed after user review. Its removal is recorded in
the original-document inventory without a broken link; AGENTS remains the instruction authority.
No ADR, release record, operator procedure or measured drill history was deleted.
Linear task tracking and the prohibition on Linear links in public release prose were made explicit
in root AGENTS, the PR template and the canonical release policy after user review. The
[structure and relocation record](../quality/documentation-audit.md#structural-changes) names every move.
Link, tree, whitespace, scope and ZIP checks were rerun after this review. The earlier 106 test
results remain valid for unchanged code/configuration/dependencies; tests were not rerun for path
changes confined to Markdown.

## Sources and method

Local Git-tracked Markdown, package manifests/exports/barrels/build commands, core contracts/entities/
services, runtime HTTP schemas/OpenAPI, PostgreSQL schema/migration SQL/repositories/client/unit of
work, source tests, CI workflows, public security overlay, standalone host/configuration and release/
recovery/profiling scripts. [Source maps](../architecture/project-map.md) identify all eligible files;
[documentation inventory](../quality/documentation-audit.md) records original document disposition.

The audit combines whole-inventory file/symbol/import/marker/link scans with focused inspection of
financial writes, tenant/auth boundaries, API composition, schema and test evidence. It is not an
exhaustive security review or a formal proof of every execution path. Relative source links refer to
the audited checkout; the portable ZIP rewrites non-document targets to the original GitHub repository
at this HEAD. The TypeScript declaration reference resolves 632 exported declarations from 124 source files.
Public API declaration inventories are snapshots, not new contract owners.

## Executed checks

| Check | Observed result |
| --- | --- |
| Focused DB-free Bun tests, 8 files | **65 passed, 0 failed**; 212 assertions; account availability, transaction entity/use case, grant policy, provisioning, matcher, HTTP transaction schema and safe errors |
| `bun --no-env-file run contract:verify` | **11 passed, 0 failed**; 550 assertions across HTTP contract and Express/OpenAPI drift suites |
| Standalone Node unit command from its manifest, 4 entry files | **30 passed, 0 failed** including subtests; release identity, URL/TLS policy, installation defaults/symlinks and upstream provenance |
| Public API TypeScript example extracted to OS temp; existing TypeScript compiler, no install | **Passed** `tsc --noEmit` with the repository TS path mappings |
| Credit workflow JavaScript example extracted to OS temp | **Passed** `node --check`; request fields/statuses statically compared with runtime schemas/routes |
| Docker daemon read-only inspection | Could not connect to the local daemon; no setup/up/build/DB reset was attempted |
| Markdown relative links and heading anchors | Checked after final edits; final counts/results recorded in the documentation audit |
| Source-map/public-export coverage | Checked against tracked eligible inventory and manifest/re-export chains; see documentation audit |
| `git diff --check` and docs-only diff review | Checked after final edits; see documentation audit |
| ZIP membership, document links and CRC | Checked on the final archive; see documentation audit |

The focused Bun command was:

```sh
bun --no-env-file test \
  packages/core/src/account/available-balance.test.ts \
  packages/core/src/transaction/entity.test.ts \
  packages/core/src/transaction/use-cases/create-transaction.use-case.test.ts \
  packages/core/src/credit-grant/policy.test.ts \
  packages/core/src/tenant/provisioning.test.ts \
  packages/core/src/reconciliation/matcher.test.ts \
  packages/http/src/contracts/transactions.test.ts \
  packages/http/src/errors.test.ts
```

Standalone unit checks used Node 22.15.0:

```sh
cd examples/self-hosted
node --test tests/release.test.mjs tests/upstream-update.test.mjs \
  tests/database-policy.test.mjs tests/installation.test.mjs
```

Bun reported 1.3.9. No current integration/restore/load/Compose pass is claimed. Historical timing
records remain at their original dates and revisions; no time-to-first-posting measurement was made.

## Limits and exclusions

- No production or shared database was accessed/reset; no local DB tests, migration/restore drill,
  live HTTP onboarding, concurrency reproduction, workload profiling or current coverage measurement
  was run. Docker unavailability blocked the clean Quick Start check.
- No full code acceptance suite, build/pack/publication dry run or fresh dependency installation was
  needed for docs-only changes. Exact new snippet types and focused contract tests were checked.
- External demo source/deployment, npm registry state, website uptime, remote GitHub checks/branch
  protection, live vulnerabilities and external market/competitor facts were not verified. Links to
  these identify resources, not availability/currentness assertions.
- No formal unused-code proof, fuzzing, penetration test, certification, production readiness/SLO
  acceptance or data-preserving legacy migration validation was performed. Potential statement
  consistency and deadlock risks are explicitly hypotheses requiring controlled tests.
- Excluded: dependencies, caches, generated `dist`/build output, temp/log/private environment files,
  `.git` internals, `.codex`, `.gokin`, `.idea`, `ll-old`, private attachments and unrelated untracked
  content. The public tracked `.env.example` is eligible; no environment values were copied.
  Generated Drizzle metadata is identified as migration tooling/history, not expanded into prose.
- Lockfile resolution trees were not audited for current vulnerabilities. Tests may consume installed
  dependencies normally; no dependency directory was manually inspected or modified.

## Portable delivery

`borecount-documentation.zip` contains the final `docs/` tree, root/package/example Markdown,
scoped public instruction/skill Markdown, and license texts at their repository-relative paths.
It contains no implementation, configuration, SQL, test, dependency, cache, secret or environment
file. Non-document links are converted **only inside the ZIP** to commit-pinned GitHub source
pointers; repository documents retain relative links. Existing version-pinned external links retain
their historical targets. The ZIP's small `ARCHIVE.md` explains these transformations.

The artifact is delivered outside the source checkout as `borecount-documentation.zip`.
The exact local output path is provided in the handoff. It is not a deployment or published package.
