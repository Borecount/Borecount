# Developer experience assessment

This page owns onboarding findings and verification limits. The executable instructions remain in
the [root README](../../README.md), [integration walkthrough](./README.md) and
[self-hosted README](../../examples/self-hosted/README.md), avoiding a competing Quick Start.

## New-user path

| Stage | Existing path / positive evidence | Friction and failure modes |
| --- | --- | --- |
| Understand the product | Root README states embedded ledger, internal balances and host ownership | A ledger is easy to mistake for payment processing; overview/matrix now make the boundary explicit |
| Choose a runtime | Trial uses Node 22 + Docker Compose v2; package development uses Bun 1.x + PostgreSQL 16 | Public package manifests have no Node engines minimum; do not equate generic JS support with browsers/edge |
| Install | Six documented terminal commands: clone, cd, npm ci, setup, up, check | Network access, Docker daemon, free loopback port, image build and UID/GID mapping can block first use |
| Configure DB/secrets | Setup generates private app/operator/tenant JSON outside build context; PostgreSQL container is supplied | Interrupted/incomplete configuration requires repair, not silent replacement; no-secret-loss retry matters |
| Initial tenant | Durable UUIDv7/raw key command; repeatable setup/provisioning | Do not regenerate identity/key on an ambiguous result; global bootstrap is not a tenant replay endpoint |
| First posting | Existing Node HTTP walkthrough authenticates, provisions USD/accounts, posts twice and asserts one transaction/two entries/trial balance | Asset and ledger/account creation are not automatically replayable; full script rerun creates new resources |
| Embed services/routes | Package READMEs, public API guide and host example expose public imports | Must configure trusted context, explicit adjustment callback, body parser/global errors and separate credential lookup |
| Handle errors | Canonical error mapper and retry table distinguish exact replay and conflicts | Oversized generic amounts reach PostgreSQL; no blanket retry-on-409 rule or automatic deadlock retry |
| Upgrade and operate | Release policy, packaged migrations, backup/restore and example checks | 0.7.0 baseline reset lacks supported in-place migration; host and library journals must remain separate |

## Current verification

The audit checked command definitions in manifests, runtime schema/example field compatibility,
public export reachability and local document links. Focused DB-free tests were run; exact results
are in [audit metadata](../ai-context/audit-metadata.md). Docker daemon inspection failed to connect,
so no clean Quick Start installation, container build or first live HTTP transaction was executed
in this audit. No elapsed setup time or experimentally measured step count is reported.

The six-command count above is a count of the written Quick Start, not an observed end-to-end user
journey. Prerequisite installation, network transfers, troubleshooting and the first-posting block
are additional work. [VERIFICATION.md](../../examples/self-hosted/VERIFICATION.md) records a historical
synthetic lifecycle/Compose run with pinned dependencies; its timings do not measure current user
onboarding and were not copied into a new speed claim.

## Example quality and follow-ups

Existing examples use stable posting references, decimal-string money, positive/negative entries,
public package imports, explicit pool shutdown and role separation. The first-posting script includes
assertions rather than merely displaying a successful response. The new [credit recipe](../product/use-cases.md)
adds reserve/capture/release/refund navigation without implementing billing/metering.

Likely adoption blockers are infrastructure prerequisites, accounting sign conventions, secret/role
separation, pre-1.0 breaking changes and missing product-level pricing/payment/UI functions. These
are code/document-derived hypotheses, not measured conversion or abandonment data. To evaluate them,
observe fresh users on an isolated installation and record prerequisite state, actual time-to-first-
posting, failed commands and recovery steps. No new dependency, deployment or product feature is
required or authorized by this documentation audit.
