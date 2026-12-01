# Host, operations and tooling map

The standalone host consumes published packages. Its tests and dependency lock are independent of package CI. The reference demo is external and has no source directory in this repository. No controller folder exists: framework route modules are the transport handlers.

[Map index](./project-map.md). Paths in the first column are repository-relative.

## `./`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [.env.example](../../.env.example) — Repository support artifact; inspect the linked file before changing it | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [.gitignore](../../.gitignore) — Repository or container build-context exclusions | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [Dockerfile.dev](../../Dockerfile.dev) — Container build/runtime recipe | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [LICENSE](../../LICENSE) — Apache-2.0 license text | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [biome.json](../../biome.json) — Lint/format rules used by package CI | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [bun.lock](../../bun.lock) — Frozen dependency-resolution metadata; not expanded here | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [docker-compose.yml](../../docker-compose.yml) — Database and/or host container composition | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [drizzle.config.ts](../../drizzle.config.ts) — Repository support artifact; inspect the linked file before changing it | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [package.json](../../package.json) — Version, runtime dependencies, exports, build and npm scripts | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [tsconfig.json](../../tsconfig.json) — TypeScript declaration/build or test compilation scope | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [tsconfig.test.json](../../tsconfig.test.json) — Test evidence: tsconfig.test | — | Test/fixture; not a production entry | See subsystem evidence below; no direct test import identified |

## `.github/scripts/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [check-openapi-contract-governance.sh](../../.github/scripts/check-openapi-contract-governance.sh) — Pull-request contract-governance procedure | — | Support / configuration | See subsystem evidence below; no direct test import identified |

## `.github/workflows/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [ci.yml](../../.github/workflows/ci.yml) — CI workflow: ci | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [release.yml](../../.github/workflows/release.yml) — CI workflow: release | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [self-hosted-example.yml](../../.github/workflows/self-hosted-example.yml) — CI workflow: self-hosted-example | — | Support / configuration | See subsystem evidence below; no direct test import identified |

## `drizzle/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [0000_2026-11-09-baseline.sql](../../drizzle/0000_2026-11-09-baseline.sql) — SQL schema/role/verification artifact; see database and security guides | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [0001_2026-11-10-reconciliation-run-rules-and-history-indexes.sql](../../drizzle/0001_2026-11-10-reconciliation-run-rules-and-history-indexes.sql) — SQL schema/role/verification artifact; see database and security guides | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [0002_2026-11-10-reconciliation-filtered-history-indexes.sql](../../drizzle/0002_2026-11-10-reconciliation-filtered-history-indexes.sql) — SQL schema/role/verification artifact; see database and security guides | — | Support / configuration | See subsystem evidence below; no direct test import identified |

## `examples/security/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [least-privilege.sql](../../examples/security/least-privilege.sql) — SQL schema/role/verification artifact; see database and security guides | — | Support / configuration | See subsystem evidence below; no direct test import identified |

## `examples/self-hosted/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [.dockerignore](../../examples/self-hosted/.dockerignore) — Repository or container build-context exclusions | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [.gitignore](../../examples/self-hosted/.gitignore) — Repository or container build-context exclusions | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [Dockerfile](../../examples/self-hosted/Dockerfile) — Container build/runtime recipe | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [Dockerfile.postgres](../../examples/self-hosted/Dockerfile.postgres) — Container build/runtime recipe | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [LICENSE](../../examples/self-hosted/LICENSE) — Apache-2.0 license text | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [compose.yml](../../examples/self-hosted/compose.yml) — Database and/or host container composition | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [package-lock.json](../../examples/self-hosted/package-lock.json) — Frozen dependency-resolution metadata; not expanded here | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [package.json](../../examples/self-hosted/package.json) — Version, runtime dependencies, exports, build and npm scripts | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [tsconfig.json](../../examples/self-hosted/tsconfig.json) — TypeScript declaration/build or test compilation scope | — | Support / configuration | See subsystem evidence below; no direct test import identified |

## `examples/self-hosted/deploy/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [init.sh](../../examples/self-hosted/deploy/init.sh) — Standalone PostgreSQL initialization entry point | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [nginx-tls.conf](../../examples/self-hosted/deploy/nginx-tls.conf) — Optional TLS ingress configuration template | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [permissions.sql](../../examples/self-hosted/deploy/permissions.sql) — SQL schema/role/verification artifact; see database and security guides | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [roles.sql](../../examples/self-hosted/deploy/roles.sql) — SQL schema/role/verification artifact; see database and security guides | — | Support / configuration | See subsystem evidence below; no direct test import identified |

## `examples/self-hosted/deploy/upstream/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [LICENSE](../../examples/self-hosted/deploy/upstream/LICENSE) — Apache-2.0 license text | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [provenance.json](../../examples/self-hosted/deploy/upstream/provenance.json) — Pinned upstream public revision and SHA-256 asset identities | — | Support / configuration | See subsystem evidence below; no direct test import identified |

## `examples/self-hosted/deploy/upstream/examples/security/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [least-privilege.sql](../../examples/self-hosted/deploy/upstream/examples/security/least-privilege.sql) — SQL schema/role/verification artifact; see database and security guides | — | Support / configuration | See subsystem evidence below; no direct test import identified |

## `examples/self-hosted/deploy/upstream/scripts/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [portable-verify.sql](../../examples/self-hosted/deploy/upstream/scripts/portable-verify.sql) — SQL schema/role/verification artifact; see database and security guides | — | Support / configuration | See subsystem evidence below; no direct test import identified |

## `examples/self-hosted/scripts/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [backup.ts](../../examples/self-hosted/scripts/backup.ts) — Standalone recovery CLI adapted to pinned npm release metadata | `readRecoveryRelease` | Support / configuration | See subsystem evidence below; no direct test import identified |
| [config.mjs](../../examples/self-hosted/scripts/config.mjs) — Generate private standalone installation configuration | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [installation.mjs](../../examples/self-hosted/scripts/installation.mjs) — Resolve installation defaults and reject unsafe secret locations | `exampleRoot`, `installationEnv` | Support / configuration | Tests: [installation.test.mjs](../../examples/self-hosted/tests/installation.test.mjs)<br>Used by: [self-hosted/scripts/config.mjs](../../examples/self-hosted/scripts/config.mjs), [self-hosted/scripts/manage.mjs](../../examples/self-hosted/scripts/manage.mjs) |
| [manage.mjs](../../examples/self-hosted/scripts/manage.mjs) — Standalone setup/up/down/check and tenant management CLI | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [migrate.mjs](../../examples/self-hosted/scripts/migrate.mjs) — Run installed package migrations and security overlay with separate credentials | `migrateSelfHosted` | Support / configuration | Tests: [database-policy.test.mjs](../../examples/self-hosted/tests/database-policy.test.mjs), [release.test.mjs](../../examples/self-hosted/tests/release.test.mjs), [self-hosted.test.mjs](../../examples/self-hosted/tests/self-hosted.test.mjs) |
| [tenant.mjs](../../examples/self-hosted/scripts/tenant.mjs) — Generate and retain a new tenant provisioning input | — | Support / configuration | See subsystem evidence below; no direct test import identified |
| [update-upstream.mjs](../../examples/self-hosted/scripts/update-upstream.mjs) — Refresh pinned public operational SQL with provenance checks | `updateUpstream` | Support / configuration | Tests: [upstream-update.test.mjs](../../examples/self-hosted/tests/upstream-update.test.mjs) |

## `examples/self-hosted/src/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [database-policy.mjs](../../examples/self-hosted/src/database-policy.mjs) — Validate database URL, credential, TLS and local-network policy | `parseDatabaseUrl` | Internal source / tooling | Tests: [database-policy.test.mjs](../../examples/self-hosted/tests/database-policy.test.mjs)<br>Used by: [self-hosted/scripts/migrate.mjs](../../examples/self-hosted/scripts/migrate.mjs), [self-hosted/src/host.ts](../../examples/self-hosted/src/host.ts) |
| [host.ts](../../examples/self-hosted/src/host.ts) — Runtime/authenticator pools and self-hosted readiness checks | `createSelfHostedServer` | Internal source / tooling | Used by: [self-hosted/src/index.ts](../../examples/self-hosted/src/index.ts) |
| [index.ts](../../examples/self-hosted/src/index.ts) — Supported package registration entry | `re-export node:fs/promises`, `re-export ./host` | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [provision.ts](../../examples/self-hosted/src/provision.ts) — Trusted CLI tenant provisioning from durable private input | — | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [release-state.mjs](../../examples/self-hosted/src/release-state.mjs) — Verify installed SQL hashes, journals and expected catalog shape | `verifyReleaseState` | Internal source / tooling | Used by: [self-hosted/scripts/migrate.mjs](../../examples/self-hosted/scripts/migrate.mjs), [self-hosted/src/host.ts](../../examples/self-hosted/src/host.ts) |

## `examples/self-hosted/src/api/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [fastify-extensions.ts](../../examples/self-hosted/src/api/fastify-extensions.ts) — Framework request context type augmentation | — | Internal source / tooling | Used by: [self-hosted/src/api/server.ts](../../examples/self-hosted/src/api/server.ts) |
| [server-types.ts](../../examples/self-hosted/src/api/server-types.ts) — Host server-construction option contracts | `CreateServerCoreOptions` | Internal source / tooling | Used by: [self-hosted/src/api/server.ts](../../examples/self-hosted/src/api/server.ts) |
| [server.ts](../../examples/self-hosted/src/api/server.ts) — Host Fastify construction, authentication hooks and endpoint composition | `createServerCore`, `registerApplication` | Internal source / tooling | Used by: [self-hosted/src/host.ts](../../examples/self-hosted/src/host.ts) |

## `examples/self-hosted/src/api/auth/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [jwt.ts](../../examples/self-hosted/src/api/auth/jwt.ts) — Host HS256 token issuance and verification | `JwtAuthConfig`, `VerifyAccessTokenOptions`, `issueAccessToken`, `verifyAccessToken` | Internal source / tooling | Used by: [self-hosted/src/api/auth/policy.ts](../../examples/self-hosted/src/api/auth/policy.ts), [self-hosted/src/api/server.ts](../../examples/self-hosted/src/api/server.ts) |
| [policy.ts](../../examples/self-hosted/src/api/auth/policy.ts) — Credit capacity invariants or host authentication/resource policy | `MIN_JWT_SIGNING_KEY_BYTES`, `DEFAULT_JWT_ISSUER`, `DEFAULT_JWT_CLOCK_SKEW_SECONDS`, `MAX_JWT_CLOCK_SKEW_SECONDS`, `MIN_JWT_ACCESS_TTL_SECONDS`, `MAX_JWT_ACCESS_TTL_SECONDS`, `DEFAULT_JWT_ACCESS_TTL_SECONDS`, `parseJwtAccessTtlSeconds`, `parseJwtClockSkewSeconds`, `parseJwtAuthConfig` | Internal source / tooling | Used by: [self-hosted/src/host.ts](../../examples/self-hosted/src/host.ts) |

## `examples/self-hosted/src/api/errors/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [borecount.ts](../../examples/self-hosted/src/api/errors/borecount.ts) — Host imports/re-exports of library domain error catalogue | — | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [host-input-error.ts](../../examples/self-hosted/src/api/errors/host-input-error.ts) — Host-owned request validation failure | `HostInputError` | Internal source / tooling | Used by: [self-hosted/src/api/resource-protection/host-protection.ts](../../examples/self-hosted/src/api/resource-protection/host-protection.ts) |
| [index.ts](../../examples/self-hosted/src/api/errors/index.ts) — Export barrel / executable entry; follow declarations below | `re-export @borecount/core/errors`, `re-export ./send-domain-error` | Internal source / tooling | Used by: [self-hosted/src/api/server.ts](../../examples/self-hosted/src/api/server.ts) |
| [send-domain-error.ts](../../examples/self-hosted/src/api/errors/send-domain-error.ts) — Serialize sanitized domain/host failures to HTTP | `mapHostError`, `sendDomainError` | Internal source / tooling | Used by: [self-hosted/src/api/errors/index.ts](../../examples/self-hosted/src/api/errors/index.ts) |

## `examples/self-hosted/src/api/observability/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [metrics.ts](../../examples/self-hosted/src/api/observability/metrics.ts) — Bounded-label process-local Prometheus metrics | `ApiMetrics`; methods: `observeRequest`, `incrementAuthFailure`, `incrementTokenIssuanceFailure`, `renderPrometheus` | Internal source / tooling | Used by: [self-hosted/src/api/server.ts](../../examples/self-hosted/src/api/server.ts) |

## `examples/self-hosted/src/api/rate-limit/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [fixed-window-limiter.ts](../../examples/self-hosted/src/api/rate-limit/fixed-window-limiter.ts) — Bounded in-memory fixed-window quota state | `RateLimitDecision`, `FixedWindowLimiter`; methods: `consume` | Internal source / tooling | Used by: [self-hosted/src/api/resource-protection/host-protection.ts](../../examples/self-hosted/src/api/resource-protection/host-protection.ts) |
| [policy.ts](../../examples/self-hosted/src/api/rate-limit/policy.ts) — Credit capacity invariants or host authentication/resource policy | `EndpointRateLimitConfig`, `RateLimitConfig`, `parseRateLimitConfig` | Internal source / tooling | Used by: [self-hosted/src/api/rate-limit/fixed-window-limiter.ts](../../examples/self-hosted/src/api/rate-limit/fixed-window-limiter.ts), [self-hosted/src/api/resource-protection/host-protection.ts](../../examples/self-hosted/src/api/resource-protection/host-protection.ts) |

## `examples/self-hosted/src/api/resource-protection/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [host-protection.ts](../../examples/self-hosted/src/api/resource-protection/host-protection.ts) — Admission budgets and awaited report-concurrency permits | `HostProtection`, `protectReports` | Internal source / tooling | Used by: [self-hosted/src/api/server.ts](../../examples/self-hosted/src/api/server.ts), [self-hosted/src/host.ts](../../examples/self-hosted/src/host.ts) |
| [trusted-proxies.ts](../../examples/self-hosted/src/api/resource-protection/trusted-proxies.ts) — Parse explicit trusted ingress IP/CIDR allowlist | `parseTrustedProxies` | Internal source / tooling | Used by: [self-hosted/src/host.ts](../../examples/self-hosted/src/host.ts) |

## `examples/self-hosted/src/utils/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [parse-integer-with-range.ts](../../examples/self-hosted/src/utils/parse-integer-with-range.ts) — Host bounded integer parsing | `parseIntegerWithinRange` | Internal source / tooling | Used by: [self-hosted/src/api/auth/policy.ts](../../examples/self-hosted/src/api/auth/policy.ts), [self-hosted/src/api/rate-limit/policy.ts](../../examples/self-hosted/src/api/rate-limit/policy.ts) |

## `examples/self-hosted/tests/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [database-policy.test.mjs](../../examples/self-hosted/tests/database-policy.test.mjs) — Test evidence: requires verified TLS remotely and accepts explicit local targets; postgres hostname is plaintext only in the explicitly marked Compose container | — | Test/fixture; not a production entry | See subsystem evidence below; no direct test import identified |
| [installation.test.mjs](../../examples/self-hosted/tests/installation.test.mjs) — Test evidence: defaults need no exported Compose variables; a custom project gets separate credentials and explicit overrides survive | — | Test/fixture; not a production entry | See subsystem evidence below; no direct test import identified |
| [release.test.mjs](../../examples/self-hosted/tests/release.test.mjs) — Test evidence: self-hosted recovery/security assets match the public release provenance; example resolves public packages from its own installation | — | Test/fixture; not a production entry | See subsystem evidence below; no direct test import identified |
| [self-hosted-compose.mjs](../../examples/self-hosted/tests/self-hosted-compose.mjs) — Test evidence: self hosted compose | — | Test/fixture; not a production entry | See subsystem evidence below; no direct test import identified |
| [self-hosted.test.mjs](../../examples/self-hosted/tests/self-hosted.test.mjs) — Test evidence: self hosted.test | — | Test/fixture; not a production entry | See subsystem evidence below; no direct test import identified |
| [upstream-update.test.mjs](../../examples/self-hosted/tests/upstream-update.test.mjs) — Test evidence: upstream refresh pins an immutable commit and preserves adapted source identity; failed downloads leave the previous snapshot intact | — | Test/fixture; not a production entry | See subsystem evidence below; no direct test import identified |

## `scripts/`

| File / responsibility | Main declarations and methods | API boundary | Tests / related files |
| --- | --- | --- | --- |
| [agent_tools.py](../../scripts/agent_tools.py) — Task inventory, scope/gate suggestions and boundary-check wrapper | `git`, `diff_scopes`, `changed_files`, `instructions`, `verification`, `main` | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [check-postgres.ts](../../scripts/check-postgres.ts) — Explicit database reachability/version check | — | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [db-backup-local.sh](../../scripts/db-backup-local.sh) — Historical fixed-name local database dump helper | — | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [db-generate-named.sh](../../scripts/db-generate-named.sh) — Generate timestamp-named Drizzle migrations | — | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [db-restore-local.sh](../../scripts/db-restore-local.sh) — Historical fixed-name local restore helper | — | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [fix-dts-relative-imports.mjs](../../scripts/fix-dts-relative-imports.mjs) — Repair relative ESM specifiers in built TypeScript declarations | — | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [portable-backup.test.ts](../../scripts/portable-backup.test.ts) — Test evidence: portable backup migration input diagnostics; identifies a missing journal without requiring PostgreSQL tools | — | Test/fixture; not a production entry | See subsystem evidence below; no direct test import identified |
| [portable-backup.ts](../../scripts/portable-backup.ts) — Snapshot-consistent whole-DB backup and isolated restore CLI | — | Internal source / tooling | Tests: [portable-backup.test.ts](../../scripts/portable-backup.test.ts) |
| [portable-drill-fixture.ts](../../scripts/portable-drill-fixture.ts) — Synthetic multi-tenant ledger and host data for the recovery drill | — | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [portable-drill.ts](../../scripts/portable-drill.ts) — Disposable cluster recovery, interruption and exact-retry drill | — | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [portable-verify.sql](../../scripts/portable-verify.sql) — SQL schema/role/verification artifact; see database and security guides | — | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [profile-grant-reservations.ts](../../scripts/profile-grant-reservations.ts) — Synthetic EXPLAIN-based reservation query-cost fixture | — | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [publish-release.test.ts](../../scripts/publish-release.test.ts) — Test evidence: selective npm release; publishes only the new adapter patch | — | Test/fixture; not a production entry | See subsystem evidence below; no direct test import identified |
| [publish-release.ts](../../scripts/publish-release.ts) — Preflight published bytes and publish missing manifest versions | `isPublished`, `pendingPackages`, `packageSpecs`, `assertPublishedContents` | Internal source / tooling | Tests: [publish-release.test.ts](../../scripts/publish-release.test.ts) |
| [release-readiness.test.ts](../../scripts/release-readiness.test.ts) — Test evidence: release readiness; retains legacy coordinated release notes | — | Test/fixture; not a production entry | See subsystem evidence below; no direct test import identified |
| [release-readiness.ts](../../scripts/release-readiness.ts) — Check package compatibility, notes, exports and HTTP version metadata | `PUBLIC_PACKAGES`, `PackageRelease`, `ReleaseManifest`, `verifyReleaseReadiness` | Internal source / tooling | Tests: [publish-release.test.ts](../../scripts/publish-release.test.ts), [release-readiness.test.ts](../../scripts/release-readiness.test.ts)<br>Used by: [publish-release.ts](../../scripts/publish-release.ts) |
| [reset-test-database.ts](../../scripts/reset-test-database.ts) — Guarded destructive disposable-test schema reset | — | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [run_compact.py](../../scripts/run_compact.py) — Run a command and retain bounded failure output in OS temporary storage | `parse_args`, `clean`, `select_excerpt`, `main` | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [test_agent_tools.py](../../scripts/test_agent_tools.py) — Test evidence: init; config | — | Test/fixture; not a production entry | See subsystem evidence below; no direct test import identified |
| [verify-migration-restore.sh](../../scripts/verify-migration-restore.sh) — Clean migration and dump/restore verification | — | Internal source / tooling | See subsystem evidence below; no direct test import identified |
| [verify-packed-packages.sh](../../scripts/verify-packed-packages.sh) — Build/pack clean-consumer artifact and export verification | — | Internal source / tooling | See subsystem evidence below; no direct test import identified |
