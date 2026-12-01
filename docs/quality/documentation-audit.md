# Documentation audit and consolidation record

Audit date/revision, inventory definitions and current test results are in [metadata](../ai-context/audit-metadata.md).
This record owns document dispositions, structural changes and delivery validation. The central
[index](../README.md#canonical-sources) owns the subject-to-canonical-source table.

The original audit's checkout-only validation did not establish that links worked in published npm artifacts;
the publication follow-up below records the gap and the required checks.

## Link audit rules by distribution context

- Internal repository documentation keeps relative file links and heading anchors. Validate them
  against the checkout after moves; do not convert the whole documentation tree to GitHub URLs.
- Audit every publishable workspace's README as consumer-facing npm documentation, using its
  manifest's `private`, `files`, exports and build command to establish the publication boundary.
  A link resolving in the checkout is not sufficient evidence that it works after installation.
- In package READMEs, use absolute public GitHub URLs for repository documentation, source files
  and sibling-package files outside that package's tarball. Preserve heading fragments. Use the
  existing `https://github.com/Borecount/Borecount/blob/main/` convention for current guidance;
  preserve version/commit-pinned targets for historical or version-specific evidence. Links to
  `main` are current guidance, not a versioned contract; the installed package's OpenAPI and
  migrations remain authoritative for that release.
- Relative links within a package may remain when their targets actually ship, such as
  `@borecount/http`'s `./openapi/openapi.yaml`. Check tarball membership rather than assuming a
  neighboring workspace or the repository's `docs/` tree will be installed.
- Audit generated packaged documentation separately. Source runbooks retain repository-relative
  links; the build must adapt their links to packaged files or absolute public targets. Do not
  change repository source links merely to make generated artifacts work.
- After package README or packaged-documentation edits, run `bun run build:packages` followed by
  `bun run pack:verify`, as CI builds before packing. Review all public package READMEs even though
  the current automated relative-link loop covers only the PostgreSQL README and packaged security
  runbook. Preserve all existing smoke, migration-integrity and import checks; a checkout link scan
  or pack dry run does not replace clean-install verification.
- Check GitHub URL paths and fragments against local tracked targets, and report remote availability
  separately if tested. Keep dated audit evidence distinct from later verification results.

## npm publication follow-up (2026-12-01)

The original consolidation introduced repository-relative links into package READMEs without
checking the installed publication boundary. Rebuilding and running the unchanged `pack:verify`
reproduced `package README has a broken packaged link: ../../docs/product/credit-grants.md`.
The PostgreSQL README's release-checklist link had the same problem; the repository `docs/` tree
is not included in that package's tarball.
After fixing the README, the same check exposed `security runbook has a broken packaged link:
../architecture/overview.md`. The adapter build's existing link rewriting also needed to cover
the runbook's new architecture, readiness, technical-debt and self-hosted example references.

All five public package READMEs (core, HTTP, PostgreSQL, Fastify and Express) were reviewed.
Links outside each package were changed to absolute GitHub URLs, including sibling-package
OpenAPI and provisioning references. The HTTP README's relative OpenAPI link was retained because
that file ships in the same package. Internal repository documentation retains relative links.
The adapter build command now rewrites those additional links only in the packaged runbook;
its source keeps relative links. No CI checks were disabled, weakened or changed.

Follow-up verification passed: `bun run build:packages`, `bun run pack:verify`, `bun run lint`,
`bun run typecheck`, `bun run test:unit`, `bun run release:verify` and `git diff --check`.
All five README link sets were checked, including 24 GitHub paths/fragments against tracked local
targets and the remaining relative OpenAPI target against the HTTP package's publication manifest.
Remote URL availability was not tested. No database or publication operation was performed.

## Original document inventory

All **61 original tracked Markdown documents** are listed individually below. Original names
identify the audit baseline; links on relocated entries point to their current document owners. “Retained” means useful content
was preserved, not automatically accepted as true. Statements were checked against local manifests,
source/schema/SQL/configuration and test evidence; source-map indexing covers the full eligible file
inventory, while deep semantic inspection was focused. No live external service/link availability
was asserted. Relative Markdown paths and heading anchors were checked after consolidation.

| Document | Purpose / components | Audience | Completeness / currentness / disposition | Duplication, contradictions, missing evidence |
| --- | --- | --- | --- | --- |
| [.agents/references/workflow-helpers.md](../../.agents/references/workflow-helpers.md) | Inventory/gate helper usage and limits | Agents / contributors | Checked against helper source; retained | Helpers suggest gates; they cannot establish complete acceptance or authorize DB reset. |
| [.agents/skills/cto/SKILL.md](../../.agents/skills/cto/SKILL.md) | cto role workflow | Agents | Role instructions retained unchanged | Not a second product specification; use only for its role. No workflow was invoked merely to index it. |
| [.agents/skills/developer/SKILL.md](../../.agents/skills/developer/SKILL.md) | developer role workflow | Agents | Role instructions retained unchanged | Not a second product specification; use only for its role. No workflow was invoked merely to index it. |
| [.agents/skills/qa/SKILL.md](../../.agents/skills/qa/SKILL.md) | qa role workflow | Agents | Role instructions retained unchanged | Not a second product specification; use only for its role. No workflow was invoked merely to index it. |
| [.agents/skills/reviewer/SKILL.md](../../.agents/skills/reviewer/SKILL.md) | reviewer role workflow | Agents | Role instructions retained unchanged | Not a second product specification; use only for its role. No workflow was invoked merely to index it. |
| [.github/pull_request_template.md](../../.github/pull_request_template.md) | Review and contract checklist | Contributors / reviewers | Corrected OpenAPI path and added release-writing checklist linked to canonical policy | Checklist alone is not automated enforcement; CI owns executed gates. |
| [AGENTS.md](../../AGENTS.md) | Repository safety, architecture and verification rules | Agents / contributors | Task tracker and public release-writing rules clarified; workflow authority retained | Intended architecture is distinguished from current adapter debt; not a runtime specification. |
| [CHANGELOG.md](../../CHANGELOG.md) | Chronological public release changes | Integrators / release maintainers | Historical release source; retained | Not an API catalogue; use current manifests/notes for compatibility. |
| `GOKIN.md` (removed) | Empty alternative instruction scaffold | Agents | Removed after user review: headings and placeholder comments only | No substantive instructions lost; root AGENTS and AI context remain authoritative. |
| [README.md](../../README.md) | Entry point, trial and package-development commands | Prospects / developers | Updated: clarified full migration chain, quality job and navigation | Summary only; detailed owners are in docs index. No live onboarding measurement. |
| [docs/README.md](../../docs/README.md) | Central navigation and canonical ownership | All audiences | Expanded canonical-source table and complete release/runbook navigation | Previously omitted architecture, capabilities, quality and recent release routes. |
| [docs/adr/0001-tenant-assets.md](../../docs/adr/0001-tenant-assets.md) | Asset identity decision and separation from grants | Architects / contributors | Decision record retained | Not rewritten as a present API reference; schema/core tests verify implementation. |
| [docs/available-balance.md](../product/available-balance.md) | Signed availability and overdraft convention | Integrators / finance engineers | Consistent with core helpers and posting/hold updates; moved to product | Future closed-period discussion is a proposal, not implemented policy. |
| [docs/contributing.md](../../docs/contributing.md) | Local setup, commands and workflow | Contributors / agents | Retained; commands checked against manifests | Repo Map stays a short summary; detailed file map now owns inventory. Local defaults are not production guidance. |
| [docs/database-schema.md](../architecture/database-schema.md) | Field semantics and persisted relationships | Integrators / DB maintainers | Corrected field semantics and expanded model reference; moved to architecture | Drizzle plus SQL own exact DDL; immutable comments in published SQL remain a documented discrepancy. |
| [docs/governance/openapi-contract-governance-gap-analysis.md](../../docs/governance/openapi-contract-governance-gap-analysis.md) | Assessment of named governance gaps | Maintainers / reviewers | Added scope limit; historical findings retained | Do not interpret closed governance gaps as complete endpoint/security proof. |
| [docs/governance/openapi-contract-governance.md](../../docs/governance/openapi-contract-governance.md) | Required contract drift check and PR gate | Contributors / reviewers | Consistent with CI script/test commands; retained | Policy requirement does not prove deployed branch protection. |
| [docs/governance/release-policy.md](../../docs/governance/release-policy.md) | Versions, compatible patches, artifacts and publication | Release maintainers / consumers | Release-writing policy added: Linear tracks tasks, public release prose omits task links; other mechanics retained | Not a registry-state check; versioning links here for detailed policy. |
| [docs/integration/README.md](../../docs/integration/README.md) | Self-hosted trial, first posting and host integration | New users / integrators | Retained walkthrough; recovery link now points to current procedure | No live rerun; exact new-user installation time remains unknown. |
| [docs/integration/adjustment-authorization.md](../../docs/integration/adjustment-authorization.md) | Required host callback and trusted actor contract | Host developers / security reviewers | Consistent with route-core and parity scenarios; retained | Intentional summary repetition in package READMEs links here; external demo follow-up is unverified. |
| [docs/integration/idempotency.md](../../docs/integration/idempotency.md) | Per-command retry identity and recovery | Integrators / client authors | Corrected stale core-only provisioning guidance | Distinct create/token/bootstrap semantics retained; not every POST is replayable. |
| [docs/integration/self-hosted-security.md](../../docs/integration/self-hosted-security.md) | Role/RLS overlay and host trust boundaries | Operators / security reviewers | Added local host evidence route and remaining-verification boundary | No automatic overlay installation, injection-proof RLS or production security certification. |
| [docs/integration/versioning.md](../../docs/integration/versioning.md) | Current compatibility and migration adoption | Integrators / release maintainers | Consistent with manifests/release tooling; retained | Release policy owns publication steps. Retired migration history is not upgrade support. |
| [docs/product/credit-grants.md](../../docs/product/credit-grants.md) | Grant account capability, FEFO, lineage, refund and reservations | Integrators / operators | Consistent with grant/hold repositories and baseline SQL; retained | Long but substantive; write-path diagrams stay in transaction-flows, not duplicated. |
| [docs/product/invariants.md](../../docs/product/invariants.md) | Financial behavior and guarantee layers | Integrators / developers / auditors | Extended with code/DB/test/proof boundaries | Historical/current test evidence distinguished; concurrent statement coherence remains unproven. |
| [docs/product/limitations.md](../../docs/product/limitations.md) | Unsupported product/platform scope | Prospects / integrators | Clarified optional standalone installation automation | No current market/production claims; detailed status belongs to feature matrix. |
| [docs/product/overview.md](../../docs/product/overview.md) | Positioning, distribution, versions, boundaries | Prospects / integrators / commercial agents | Updated from manifests; architecture detail moved to its new canonical owner | No live npm/site availability or demand verification. |
| [docs/product/transaction-flows.md](../../docs/product/transaction-flows.md) | Financial record creation and transaction flow diagrams | Developers / auditors | Consistent with transaction/hold/grant write helpers; retained | Owns workflow detail; architecture links here rather than reproducing branch diagrams. |
| [docs/releases/0.2.0.md](../../docs/releases/0.2.0.md) | Version-specific change and upgrade record | Integrators / release historians | Historical release record retained unchanged | Old LuxLedger names/SQL chains are intentional history; current overview/versioning/schema own installation guidance. |
| [docs/releases/0.2.1.md](../../docs/releases/0.2.1.md) | Version-specific change and upgrade record | Integrators / release historians | Historical release record retained unchanged | Old LuxLedger names/SQL chains are intentional history; current overview/versioning/schema own installation guidance. |
| [docs/releases/0.3.0.md](../../docs/releases/0.3.0.md) | Version-specific change and upgrade record | Integrators / release historians | Historical release record retained unchanged | Old LuxLedger names/SQL chains are intentional history; current overview/versioning/schema own installation guidance. |
| [docs/releases/0.4.0.md](../../docs/releases/0.4.0.md) | Version-specific change and upgrade record | Integrators / release historians | Historical release record retained unchanged | Old LuxLedger names/SQL chains are intentional history; current overview/versioning/schema own installation guidance. |
| [docs/releases/0.5.0.md](../../docs/releases/0.5.0.md) | Version-specific change and upgrade record | Integrators / release historians | Historical release record retained unchanged | Old LuxLedger names/SQL chains are intentional history; current overview/versioning/schema own installation guidance. |
| [docs/releases/0.6.0.md](../../docs/releases/0.6.0.md) | Version-specific change and upgrade record | Integrators / release historians | Historical release record retained unchanged | Old LuxLedger names/SQL chains are intentional history; current overview/versioning/schema own installation guidance. |
| [docs/releases/0.7.0.md](../../docs/releases/0.7.0.md) | Version-specific change and upgrade record | Integrators / release historians | Historical release record retained unchanged | Old LuxLedger names/SQL chains are intentional history; current overview/versioning/schema own installation guidance. |
| [docs/releases/0.8.0.md](../../docs/releases/0.8.0.md) | Version-specific change and upgrade record | Integrators / release historians | Historical release record retained unchanged | Old LuxLedger names/SQL chains are intentional history; current overview/versioning/schema own installation guidance. |
| [docs/releases/postgres-adapter-0.8.1.md](../../docs/releases/postgres-adapter-0.8.1.md) | Version-specific change and upgrade record | Integrators / release historians | Historical release record retained unchanged | Old LuxLedger names/SQL chains are intentional history; current overview/versioning/schema own installation guidance. |
| [docs/runbooks/backdated-bulk-posting.md](../../docs/runbooks/backdated-bulk-posting.md) | Backdating, all-or-nothing bulk and operational cost | Integrators / operators | Consistent with 100-item HTTP cap and transaction loop; retained | Future checkpoint model is explicitly proposed. Per-item ordering is no universal deadlock proof. |
| [docs/runbooks/backup-restore-drill-mvp.md](../../docs/runbooks/backup-restore-drill-mvp.md) | Earlier fixed-name local dump/restore drill | Local operators / historians | Added explicit historical label and current runbook link | Old timings/counts retained; old local restore is not current isolated recovery guidance. |
| [docs/runbooks/baseline-reconciliation.md](../../docs/runbooks/baseline-reconciliation.md) | Upload/match/history and ambiguous-response recovery | Operators / integrators | Consistent with service/repository/matcher; retained | One-to-one synchronous baseline, no settlement or provider connector. Date matching uses transaction creation time. |
| [docs/runbooks/credit-grant-expiration.md](../../docs/runbooks/credit-grant-expiration.md) | Due FEFO processing, bounded claims and recovery | Worker authors / operators | Consistent with SKIP LOCKED/latest-capacity queries; retained | No deployed scheduler or proven backlog latency; empty concurrent run alone does not prove completion. |
| [docs/runbooks/jwt-key-rotation.md](../../docs/runbooks/jwt-key-rotation.md) | HS256 key overlap, grace, emergency and rollback | Host operators / security | Matches local host auth policy; retained | Operational procedure assumes this host profile, not package-installed JWT middleware. |
| [docs/runbooks/observability-mvp.md](../../docs/runbooks/observability-mvp.md) | Metrics/log hygiene and initial alert examples | Host operators | Metrics names/profile checked against local host; retained | Thresholds are initial guidance, not observed production SLO or deployed alerts. |
| [docs/runbooks/operations-auth-mvp.md](../../docs/runbooks/operations-auth-mvp.md) | Bootstrap, key lifecycle and auth incident response | Host operators | Host-profile procedure retained | Demo commands belong to another checkout; local host has separate setup commands. JWT detailed rotation is linked, not replaced. |
| [docs/runbooks/portable-backup-evidence.md](../../docs/runbooks/portable-backup-evidence.md) | Dated synthetic recovery measurements | Operators / evaluators | Historical evidence retained unchanged | No reproduction or new timing measured; not production RPO/RTO evidence. |
| [docs/runbooks/portable-backup-restore.md](../../docs/runbooks/portable-backup-restore.md) | Current whole-DB isolated recovery and custody | DB/host operators | Consistent with portable-backup/drill/SQL verifier; retained | Off-host/storage commands are operator examples, not executed services. No PITR or tenant-only restore. |
| [docs/runbooks/snapshot-guarantees.md](../product/snapshot-guarantees.md) | Snapshot mutability, ordering and export limits | Integrators / DB operators | Clarified determinism requires the same dataset; guarantees moved from runbooks to product | This is the owner for snapshot guarantees; schema links rather than redefines them. |
| [examples/self-hosted/CONFIGURATION.md](../../examples/self-hosted/CONFIGURATION.md) | Host env/private JSON, quotas, TLS/auth and lifecycle | Host developers / operators | Checked against host/config/auth/rate-limit/release-state modules; retained | Host-owned values must not be generalized to library packages; distributed enforcement absent. |
| [examples/self-hosted/README.md](../../examples/self-hosted/README.md) | Standalone setup, provisioning and operator entry points | New users / host developers | Checked against independent manifest/manage scripts; retained | Version-pinned external operational links intentionally preserve provenance. |
| [examples/self-hosted/VERIFICATION.md](../../examples/self-hosted/VERIFICATION.md) | 2026-11-17 standalone acceptance evidence | Operators / evaluators | Historical record retained unchanged | Current Docker unavailable; old dependency audit is not a current vulnerability inventory. |
| [packages/core/AGENTS.md](../../packages/core/AGENTS.md) | Scoped package or script ownership and verification | Agents / contributors | Instruction source retained unchanged | Read together with root AGENTS; intended boundaries do not imply all existing debt is resolved. |
| [packages/core/README.md](../../packages/core/README.md) | core package usage and boundary | Package consumers | Checked public barrel/service/filter/provisioning contracts; retained | Some snippets are illustrative fragments; complete runnable service composition now has one owner. |
| [packages/express-routes/AGENTS.md](../../packages/express-routes/AGENTS.md) | Scoped package or script ownership and verification | Agents / contributors | Instruction source retained unchanged | Read together with root AGENTS; intended boundaries do not imply all existing debt is resolved. |
| [packages/express-routes/README.md](../../packages/express-routes/README.md) | express-routes package usage and boundary | Package consumers | Checked context/authorization/parser composition and pages; retained | Example actor resolver is host pseudocode, not a supplied identity implementation. |
| [packages/fastify-routes/AGENTS.md](../../packages/fastify-routes/AGENTS.md) | Scoped package or script ownership and verification | Agents / contributors | Instruction source retained unchanged | Read together with root AGENTS; intended boundaries do not imply all existing debt is resolved. |
| [packages/fastify-routes/README.md](../../packages/fastify-routes/README.md) | fastify-routes package usage and boundary | Package consumers | Checked registerLedgerAdapter/options and route families; retained | Family list is a summary; OpenAPI owns full current route list. |
| [packages/http/AGENTS.md](../../packages/http/AGENTS.md) | Scoped package or script ownership and verification | Agents / contributors | Instruction source retained unchanged | Read together with root AGENTS; intended boundaries do not imply all existing debt is resolved. |
| [packages/http/README.md](../../packages/http/README.md) | http package usage and boundary | Package consumers | Consolidated duplicate errors bullet and fixed stale release-checklist anchor | OpenAPI/runtime schemas remain canonical; guide now indexes every supported subpath. |
| [packages/postgres-adapter/AGENTS.md](../../packages/postgres-adapter/AGENTS.md) | Scoped package or script ownership and verification | Agents / contributors | Instruction source retained unchanged | Read together with root AGENTS; intended boundaries do not imply all existing debt is resolved. |
| [packages/postgres-adapter/README.md](../../packages/postgres-adapter/README.md) | postgres-adapter package usage and boundary | Package consumers | Corrected grant-enabled hold support, lowercase UUIDv7 and stale release-checklist link | Factory/unit-of-work/provisioning/migrations remain package detail; no architecture extraction performed. |
| [scripts/AGENTS.md](../../scripts/AGENTS.md) | Scoped package or script ownership and verification | Agents / contributors | Instruction source retained unchanged | Read together with root AGENTS; intended boundaries do not imply all existing debt is resolved. |

## Structural changes

The subject-based sections now distinguish product behavior, structural references, consumer recipes,
operator actions, quality evidence and future commercial proposals. Root docs contain the index and
contributor guide. The new section boundaries are documented in the
[organization table](../README.md#document-organization).

| Original location | Current canonical owner | Reason |
| --- | --- | --- |
| `docs/available-balance.md` | [product/available-balance.md](../product/available-balance.md) | Defines financial behavior and overdraft semantics, alongside the other product invariants |
| `docs/database-schema.md` | [architecture/database-schema.md](../architecture/database-schema.md) | Structural persistence reference: columns, relationships, keys, indexes and migrations |
| `docs/runbooks/snapshot-guarantees.md` | [product/snapshot-guarantees.md](../product/snapshot-guarantees.md) | Describes consistency/time/pagination guarantees; it is not an operator procedure |
| `docs/product/commercial-potential.md` (new in this audit) | [strategy/commercial-potential.md](../strategy/commercial-potential.md) | Future technical options must be separate from the implemented product description |

All four relocated documents were compared against the initial documentation ZIP with Markdown
link targets normalized: full text was preserved. Incoming references and outgoing relative links
were repaired. The root/index, repository map, AI routes, audit metadata and portable bundle reflect
the final paths. No redirect copies or parallel specifications were introduced.

`GOKIN.md` was removed after user review: it contained only empty headings and placeholder comments.
There was no useful instruction content to consolidate. Root AGENTS and package-local instructions
remain the authority. No ADR, release note, operator procedure or dated drill record was removed.
Historical release-pinned external references retain their original version context.

The detailed source map remains split by core, HTTP/framework, PostgreSQL and support/host because
of its size. Package-boundary/lifecycle explanation has one architecture owner; product and README
summaries link to it. Financial flows, OpenAPI, retry policy and runbook steps remain with their
existing canonical owners rather than being copied into new guides.

## Resolved contradictions and duplication

- Linear is now explicitly identified as the task tracker in root AGENTS and the PR template.
  The release policy owns the rule excluding Linear task links from public release descriptions,
  versioned notes and changelog entries. Branch/PR issue-ID conventions and historical releases
  remain unchanged.

- PostgreSQL README claimed holds reject grant-enabled accounts. It now agrees with grant allocation,
  partial capture/void implementations and the existing grant guide.
- The same README accepted a generic lowercase UUID for provisioning. Core requires lowercase UUIDv7;
  the text now names that requirement.
- Schema prose called account snapshots immutable and omitted REFUND lineage. It now distinguishes
  mutable backdated account projections from append-only grant capacity history and lists refunds. Reconciliation prose now matches actual criteria, rule-ID arrays and result fields,
  removing nonexistent enabled/error/created-at columns. Incorrect immutable SQL comments were recorded as debt, preserving published migrations.
- Idempotency's core-only section described a generic host durable key instead of the implemented
  tenant/current-credential comparison and global bootstrap skip behavior. It now links the actual
  provisioning contract and recovery requirements.
- Root README's migration description omitted two follow-on migrations, and its unit-job summary
  understated current CI. Both now match the chain/workflow.
- Product limitations omitted local installation tooling. They now distinguish standalone setup
  from fleet/managed deployment.
- HTTP/PostgreSQL README release-checklist anchors were stale. Both point to the existing release
  checklist; no duplicate checklist was created. The HTTP errors bullet was consolidated.
- PR template still named `packages/ledger-http`; it now names the actual HTTP OpenAPI path.
- Earlier local backup instructions remain historical; current integration recovery points to the
  portable procedure. Historical timings are not promoted to current performance claims.
- Governance gap analysis now explicitly limits its verdict to the named mechanisms. Current
  testing/readiness pages carry broader evidence limits.

## Final documentation tree

The following tree covers `docs/`; root/package/example/agent Markdown and license texts are also
included in the portable bundle at their existing paths.

```text
docs/
├── adr/
│   └── 0001-tenant-assets.md
├── ai-context/
│   ├── README.md
│   ├── audit-metadata.md
│   └── codex-task-guide.md
├── architecture/
│   ├── database-schema.md
│   ├── overview.md
│   ├── project-map-core.md
│   ├── project-map-http.md
│   ├── project-map-postgres.md
│   ├── project-map-support.md
│   └── project-map.md
├── governance/
│   ├── openapi-contract-governance-gap-analysis.md
│   ├── openapi-contract-governance.md
│   └── release-policy.md
├── integration/
│   ├── README.md
│   ├── adjustment-authorization.md
│   ├── developer-experience.md
│   ├── idempotency.md
│   ├── public-api-reference.md
│   ├── public-api.md
│   ├── self-hosted-security.md
│   └── versioning.md
├── product/
│   ├── available-balance.md
│   ├── credit-grants.md
│   ├── feature-matrix.md
│   ├── invariants.md
│   ├── limitations.md
│   ├── overview.md
│   ├── snapshot-guarantees.md
│   ├── transaction-flows.md
│   └── use-cases.md
├── quality/
│   ├── documentation-audit.md
│   ├── performance.md
│   ├── production-readiness.md
│   ├── technical-debt.md
│   └── testing.md
├── releases/
│   ├── 0.2.0.md
│   ├── 0.2.1.md
│   ├── 0.3.0.md
│   ├── 0.4.0.md
│   ├── 0.5.0.md
│   ├── 0.6.0.md
│   ├── 0.7.0.md
│   ├── 0.8.0.md
│   └── postgres-adapter-0.8.1.md
├── runbooks/
│   ├── backdated-bulk-posting.md
│   ├── backup-restore-drill-mvp.md
│   ├── baseline-reconciliation.md
│   ├── credit-grant-expiration.md
│   ├── jwt-key-rotation.md
│   ├── observability-mvp.md
│   ├── operations-auth-mvp.md
│   ├── portable-backup-evidence.md
│   └── portable-backup-restore.md
├── strategy/
│   └── commercial-potential.md
├── README.md
└── contributing.md
```

## Created documents

Twenty newly authored documents, shown at their final paths:

- [docs/ai-context/README.md](../../docs/ai-context/README.md)
- [docs/ai-context/audit-metadata.md](../../docs/ai-context/audit-metadata.md)
- [docs/ai-context/codex-task-guide.md](../../docs/ai-context/codex-task-guide.md)
- [docs/architecture/overview.md](../../docs/architecture/overview.md)
- [docs/architecture/project-map-core.md](../../docs/architecture/project-map-core.md)
- [docs/architecture/project-map-http.md](../../docs/architecture/project-map-http.md)
- [docs/architecture/project-map-postgres.md](../../docs/architecture/project-map-postgres.md)
- [docs/architecture/project-map-support.md](../../docs/architecture/project-map-support.md)
- [docs/architecture/project-map.md](../../docs/architecture/project-map.md)
- [docs/integration/developer-experience.md](../../docs/integration/developer-experience.md)
- [docs/integration/public-api-reference.md](../../docs/integration/public-api-reference.md)
- [docs/integration/public-api.md](../../docs/integration/public-api.md)
- [docs/product/feature-matrix.md](../../docs/product/feature-matrix.md)
- [docs/product/use-cases.md](../../docs/product/use-cases.md)
- [docs/quality/documentation-audit.md](../../docs/quality/documentation-audit.md)
- [docs/quality/performance.md](../../docs/quality/performance.md)
- [docs/quality/production-readiness.md](../../docs/quality/production-readiness.md)
- [docs/quality/technical-debt.md](../../docs/quality/technical-debt.md)
- [docs/quality/testing.md](../../docs/quality/testing.md)
- [docs/strategy/commercial-potential.md](../../docs/strategy/commercial-potential.md)

## Updated documents in place

- [.github/pull_request_template.md](../../.github/pull_request_template.md)
- [AGENTS.md](../../AGENTS.md)
- [README.md](../../README.md)
- [docs/README.md](../../docs/README.md)
- [docs/governance/openapi-contract-governance-gap-analysis.md](../../docs/governance/openapi-contract-governance-gap-analysis.md)
- [docs/governance/release-policy.md](../../docs/governance/release-policy.md)
- [docs/integration/README.md](../../docs/integration/README.md)
- [docs/integration/idempotency.md](../../docs/integration/idempotency.md)
- [docs/integration/self-hosted-security.md](../../docs/integration/self-hosted-security.md)
- [docs/product/invariants.md](../../docs/product/invariants.md)
- [docs/product/limitations.md](../../docs/product/limitations.md)
- [docs/product/overview.md](../../docs/product/overview.md)
- [docs/runbooks/backup-restore-drill-mvp.md](../../docs/runbooks/backup-restore-drill-mvp.md)
- [packages/http/README.md](../../packages/http/README.md)
- [packages/postgres-adapter/README.md](../../packages/postgres-adapter/README.md)

The three relocated original documents and one relocated new document are listed in the structural
changes table above. The removed empty GOKIN scaffold is recorded in the original inventory.

## Verification and delivery result

- Inventory/static indexing: 421 tracked files; 419 text files indexed/inspected, 61 original
  Markdown documents, 320 source/test/script/SQL files, five public packages, 45 source-directory
  groups, 11 resource application services and 19 baseline tables. Lockfiles were inventoried
  without expanding their dependency trees. Focused semantic inspection is not a complete
  line-by-line security review.
- Source-map coverage: every eligible original tracked file is indexed or has an explicit relocation/removal disposition; no missing source paths. Generated migration
  metadata and dependency-resolution trees follow the explicit map exclusion policy.
- Public API coverage: all 29 manifest export subpaths inventoried; TypeScript resolution produced
  632 public declarations from 124 source files. The declaration reference owns the signature snapshot;
  the guide owns usage. OpenAPI remains the sole complete wire specification.
- Current safe checks: 65 focused Bun tests, 11 contract tests, and 30 standalone Node unit tests passed
  (106 total, zero failed). The new service example passed a no-emit TypeScript check; the credit
  workflow passed JavaScript syntax and static request/response inspection. Commands and limits are
  in [metadata](../ai-context/audit-metadata.md).
- Final repository validation: 80 Markdown files, 1,571 local file/heading references, zero broken
  targets; all new table rows, the documentation tree and all 12 source line pointers checked.
  `git diff --check` passed. Remote service availability and remote anchors were not tested.
- Portable bundle: 84 entries (81 Markdown including ARCHIVE.md, three license texts); all 500
  local document links/anchors and ZIP CRC checked after creation. Source-pointer rewriting was
  checked against existing repository targets. No application source, SQL, config, test, lockfile, environment, dependency,
  cache or private attachment is included. The final package contains only Markdown and license texts.
- No Critical defect was demonstrated. High findings are unsupported legacy-chain data upgrades and
  a potential concurrent statement-consistency issue, the latter not reproduced. See the
  [debt register](./technical-debt.md) for precise triggers and remaining evidence.
- Docker daemon was unavailable, so Quick Start, integration/concurrency and recovery/load drills
  were not executed. No installation-time, production capacity, certification or market-demand claim
  was made. No product development, commit, push, deployment or publication occurred.

Four documents were relocated for clearer subject ownership; one empty instruction scaffold was
removed. Useful content and all release/ADR/operator history were preserved. The standalone archive is
`borecount-documentation.zip`; its `ARCHIVE.md` explains local
document navigation and commit-pinned source pointers.
