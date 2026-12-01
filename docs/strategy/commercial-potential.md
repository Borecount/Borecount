# Technical commercialization feasibility

This is a technical option assessment, not a roadmap, market recommendation or implementation
request. Development remains paused. Repository evidence cannot establish willingness to pay,
customer demand, competitor pricing or a launch date. No external market research was performed.
The [capability matrix](../product/feature-matrix.md) owns present status; proposals below are not Implemented
or Planned features merely because they are technically possible.

Complexity is relative engineering judgment: **Small** extends existing composition/documentation;
**Medium** adds a bounded application/UI/workflow; **Large** introduces a new platform, trust boundary
or operating model. These are not time/cost estimates and assume a team already understands the
ledger. All options inherit [readiness gaps](../quality/production-readiness.md).

| Direction | Reusable components | Missing capability and necessary work | Complexity / dependencies | Principal risks |
| --- | --- | --- | --- | --- |
| Managed cloud | Core services, PostgreSQL adapter, provisioning, backup tools and host example | Control plane, account/tenant lifecycle, billing/entitlements, automated secure provisioning, fleet migrations, HA, monitoring and support | Large; cloud infrastructure, identity, secret management, billing and SRE | Shared-resource isolation, recovery, migration compatibility, service commitments |
| Hosted ledger API | Existing Fastify/Express surface, token/key service and OpenAPI | Hardened hosted authentication/authorization, API gateway, distributed quotas, abuse handling, versioned client experience | Large; managed DB, ingress, identity and observability | Trusted tenant GUC, key custody, hot tenants and public-network attack surface |
| Borecount Studio | Schemas, DTOs, journal/hold/grant/reconciliation reads | New frontend and backend-for-frontend, user identity, role policy, safe privileged-action UX and audit trail | Large; UI stack and host identity/authorization | Exposing keys/privileged mutations; misleading derived balances |
| Dashboard | Trial balance, history, bounded statements and metrics | Presentation, aggregation/report definitions, caching, filter UX and access policy | Medium; frontend, reporting queries, metrics storage | Freshness, large datasets, insufficient financial-report semantics |
| Ledger Explorer | Paginated transactions/entries, relations and grant provenance | Search navigation, account/transaction detail views, export consistency and permission model | Medium; UI and host API | Cursor/time semantics, sensitive metadata and concurrent backdated history |
| Enterprise Edition | Same core/HTTP/DB contract and recovery primitives | Define actual differentiated requirements such as SSO, granular RBAC, governed exports and support lifecycle; avoid a speculative fork | Large; enterprise identity and operational policy | Undefined scope, duplicated invariants, compatibility and contractual claims |
| Audit tools | Statements, lineage, reconciliation reports and backup verification | Reproducible frozen evidence exports, reviewer workflow, signing/retention and report generation | Medium to Large; storage, identity, evidence model | Mutable projections, trusted admin SQL and claims of tamper proofing/certification |
| Reconciliation tools | Deterministic one-to-one matcher, import/rule/run/history endpoints | Provider connectors, bounded/scalable matching, exception triage UI and retry-safe job orchestration | Medium to Large; provider APIs, worker/queue and UI | Unbounded current run inputs, ambiguous provider records, no settlement execution |
| AI billing infrastructure | Multi-assets, grants/FEFO, holds/partial capture, refunds and atomic host composition | Usage meters, rating/price catalog, durable job lifecycle, provider adapter, invoices and cash purchase workflow | Large; usage pipeline, external providers and billing system | Meter accuracy, reservation estimates, cross-system retries and unit conversion |
| Ready-made SaaS integrations | Public ESM APIs, host unit of work and OpenAPI | Select connector contract, map events/accounting, implement provider idempotency/outbox/reconciliation and examples | Medium per bounded connector; provider SDK/API and host data model | Provider version drift, duplicated/missing events, incorrect accounting mapping |
| Paid technical support | Existing package boundaries, test suites, runbooks and reproducible host | Supported-version policy, triage/repro tooling, secure incident data handling and service process | Small to Medium technically; staffing, release/support policy | Promising response/security/recovery guarantees beyond demonstrated evidence |

## Evidence needed before commercial claims

Validate technical prototypes against [use cases](../product/use-cases.md), run host acceptance and capacity
measurements, and separately obtain customer/problem evidence. For competitive positioning compare
specific dated public contracts and verified offerings, not inferred absences or assumed prices.
For marketing use only bounded present-tense claims supported by the matrix and invariants; avoid
"production-grade", "compliant", throughput or market-leader language without independent evidence.
The [AI entry point](../ai-context/README.md) supplies reading routes for research and task preparation.
