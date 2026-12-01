# AI context entry point

Borecount is an embeddable tenant-isolated double-entry ledger with PostgreSQL persistence and
Fastify/Express HTTP adapters. The repository supplies a reusable library and an optional standalone
host recipe. Development is paused for this documentation audit; no feature implementation,
publication or deployment is authorized. The [metadata](./audit-metadata.md) fixes the audited revision.

Use this page as a router, not a competing technical specification. Present capabilities and limits
are owned by the [feature matrix](../product/feature-matrix.md), [invariants](../product/invariants.md)
and [limitations](../product/limitations.md). Versions/distribution belong to the
[overview](../product/overview.md); architecture and file locations belong to the
[architecture index](../architecture/project-map.md). Grants, reservations, partial capture,
refunds, reversal/correction and bounded statements exist. Pricing/metering, payment networks,
UI, managed HA and period closing do not follow from those primitives.

## Reading routes

| Task | Read in order | Required distinction |
| --- | --- | --- |
| Commercial analysis | Overview → feature matrix → use cases → commercial feasibility → readiness | Technical fit is not paid demand or launch readiness |
| Find customers | [Use cases](../product/use-cases.md) → [commercial feasibility](../strategy/commercial-potential.md) → limitations | Buyer/customer hypotheses need separately sourced interviews/research; repository has no validated lead list |
| Competitor analysis | Overview → feature matrix → [public API](../integration/public-api.md) → performance | Compare verified dated competitor sources; absence in this checkout says nothing about another product |
| Marketing materials | Overview → feature matrix → invariants → readiness | Quote bounded implemented behavior; no invented TPS, certifications, adoption or production-grade claims |
| Technical audit | Metadata → [documentation inventory](../quality/documentation-audit.md) → project map → testing → debt/readiness | Test source, a current executed result and a production guarantee are different evidence |
| New feature | Root/package AGENTS → architecture → matching map section → invariants → [task guide](./codex-task-guide.md) | Respect inward dependencies and distinguish proposal from current implementation |
| Bug fix | Metadata → affected map/module → linked tests → retry/invariants → technical debt | Establish a concrete trigger and baseline before attributing a defect |
| Security analysis | [Security baseline](../integration/self-hosted-security.md) → [adjustment policy](../integration/adjustment-authorization.md) → host configuration → readiness | RLS tenant context is trusted application input; packages do not authenticate requests |
| Financial invariants | Invariants → [balance convention](../product/available-balance.md) → [flows](../product/transaction-flows.md) → grants → DB schema | Signed journal amounts, normalized availability and lot capacity are distinct |
| Codex task specification | Task guide → map → API/schema/affected invariants → testing/debt | Include acceptance criteria, exact files/symbols, failure/replay/concurrency cases and authorized scope |

## Working rules and evidence

Repository [AGENTS.md](../../AGENTS.md) owns safety/workflow constraints. Package-local AGENTS files
refine them. The `.agents` skills have separate roles: [cto](../../.agents/skills/cto/SKILL.md) refines
work, [developer](../../.agents/skills/developer/SKILL.md) implements, [qa](../../.agents/skills/qa/SKILL.md)
validates, [reviewer](../../.agents/skills/reviewer/SKILL.md) reviews. Do not load every workflow or treat
an implementation example as permission to resume development. The shared helper
[reference](../../.agents/references/workflow-helpers.md) describes inventory/gate commands.

For every externally prepared task, state the baseline SHA, input evidence, current behavior,
requested change and unresolved decisions. Do not invent issue IDs, current registry versions,
market facts, test results or roadmap commitments. Private issue/customer context must not enter
this public repository. Historical LuxLedger release notes are intentionally retained and are not
current package installation guidance.

In the documentation ZIP, document links remain local. Source/configuration/test links point to the
original repository at the audited commit; the ZIP contains no source or dependency tree. An agent
without source access can prepare a bounded task from these documents, but must label code-level
assumptions for verification before implementation.
