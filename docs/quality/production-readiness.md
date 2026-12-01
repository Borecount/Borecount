# Production readiness assessment

Borecount has implemented ledger primitives and explicit operation contracts. This audit does not
establish production acceptance for any deployment. It found no demonstrated Critical defect, but
identified upgrade, concurrent-read and capacity risks requiring further evidence. This assessment
is scoped to [the audited revision](../ai-context/audit-metadata.md), not live infrastructure.

| Category | Current state and evidence | Missing acceptance / operational decision |
| --- | --- | --- |
| Functional completeness | [Feature matrix](../product/feature-matrix.md): accounts/postings/holds/grants/refunds/statements/reconciliation | No payment network, pricing/metering, invoice, UI, period closing or managed control plane |
| Financial correctness | [Core invariants](../product/invariants.md), PostgreSQL constraints and scenario tests | No formal proof; rerun full real-DB acceptance, bigint boundaries and adversarial interleavings for the target workload |
| Reliability and atomicity | Explicit transactions, unique-reference replay and host unit of work; dedicated rollback suites | Remote side effects need host saga/outbox; deadlock/serialization retries are not installed |
| Security | [Least-privilege/RLS overlay](../integration/self-hosted-security.md), safe errors, role/context checks and historical host canary evidence | Actual TLS/secrets/role graph/log capture, dependency review and penetration testing for the deployed host |
| API stability | Compatible major/minor packages and independent patches; [release policy](../governance/release-policy.md) | Pre-1.0 breaking minors, custom port migration burden; no long-term-support promise found |
| Documentation | Canonical ownership index, source map, capability evidence and dated audit | Keep snapshots current as implementation resumes; external docs/registry availability was not checked |
| Integration experience | [Quick Start](../../README.md), asserted first posting, standalone host and service API example | Fresh-install measurement blocked by unavailable Docker; validate on a clean supported environment |
| Test/quality pipeline | DB-free, real-DB, contract/parity, build/pack/release and native/Compose CI definitions | Latest remote CI status and line/branch coverage not established; see [testing limits](./testing.md) |
| Observability | Host metrics, bounded request IDs, safe correlated logs and [alert examples](../runbooks/observability-mvp.md) | Deploy metrics storage/dashboards/alerts and verify delivery; process-local metrics alone are insufficient |
| Backup | Snapshot-consistent logical bundles with checksums/history/tool metadata; [current recovery procedure](../runbooks/portable-backup-restore.md) | Encrypted off-host transfer/retention, secret/role recovery and custody for real customer data |
| Restore | Isolated-cluster preflight/restore/SQL and API replay drill; dated [evidence](../runbooks/portable-backup-evidence.md) | Rehearse realistic volumes, interruptions, actual host dependencies and cutover; synthetic timings are no RPO/RTO guarantee |
| Version upgrades | Packaged SQL/journal and independent host migrations; unchanged 0.8.0-to-adapter-0.8.1 chain | No supported data-preserving 0.7.0-to-0.8.0 path; retain old release/history until validated conversion exists |
| Concurrency/read consistency | Row/advisory locks, atomic projections, scoped cursors and bounded statements | Cross-query statement coherence under concurrent writers and frozen exports need explicit validation; [D2](./technical-debt.md) |
| Performance/scalability | Indexed keyset and latest-capacity queries; synthetic profiling tool | No published TPS/latency/HA envelope; hot accounts, backdating, reconciliation and aggregate pool limits need measurement |
| Compliance/financial operations | Journal and attribution records can support host audit workflows | No certification, regulatory compliance, bank safeguarding or external tamper attestation established |

## Acceptance boundary

Use existing [security](../integration/self-hosted-security.md), [auth](../runbooks/operations-auth-mvp.md),
[key rotation](../runbooks/jwt-key-rotation.md),
[expiration](../runbooks/credit-grant-expiration.md) and [recovery](../runbooks/portable-backup-restore.md)
runbooks as the operating procedures, with [snapshot guarantees](../product/snapshot-guarantees.md)
as the behavioral reference. This page identifies evidence gaps without maintaining a
second copy of their steps. Fixing the High findings and completing the relevant host checks is
necessary before making stronger public readiness claims; it does not on its own constitute a
commercial or regulatory approval.
