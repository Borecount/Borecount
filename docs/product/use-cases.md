# Business integration patterns

This page evaluates technical applicability, not customer demand. Each row is an integration pattern
inferred from the [implemented capabilities](./feature-matrix.md), not a validated vertical product.
All scenarios require a Node-compatible host, PostgreSQL 16, tenant provisioning/authentication,
secure configuration, monitoring and tested recovery. Use the [self-hosted example](../../examples/self-hosted/README.md)
for a concrete host; apply [readiness checks](../quality/production-readiness.md) to the actual deployment.

**Component-ready** means primitives exist for a host prototype. **Substantial host work** means key
workflow/product concerns are absent. Neither label is production acceptance or commercial proof.

| Scenario / business problem | Existing primitives and integration | Client must implement | Constraints / additional infrastructure | Readiness and evidenced advantage |
| --- | --- | --- | --- | --- |
| AI SaaS credits: consume prepaid/promotional capacity | Separate tenant asset and grant-enabled CREDIT/DISALLOW account; issue grants, reserve before inference, capture actual cost, void remainder | Model/provider metering, price catalog, reservation estimate, user attribution, invoices and payment purchase | Worker for expiration, usage/outbox store, provider connector; reject/refund only eligible credit | Component-ready: exact retries, FEFO and provenance are tested in grant/hold integration suites |
| Prepaid API billing: authorize usage against a balance | Ordinary funded wallet or grant-backed prepaid lots; hold/commit around API job | API gateway metering, per-request durable usage ID, pricing and failed-job policy | DB write on authorization, hot-account contention, remote work outside SQL transaction | Component-ready: available-balance and concurrent-reservation tests establish selected double-spend protections |
| Usage-based billing: charge after measurement | Post idempotent charges or aggregate balanced bulk items | Meter collection/deduplication, rating, subscription tiers, invoice generation, collection and delinquency | External usage queue and rated-event database; bound batches to 100 HTTP items | Substantial host work: no native meter/rater/invoice; ledger retries prevent duplicate rated postings |
| Internal wallets: maintain customer balances | Ordinary DEBIT clearing and CREDIT liability accounts; funding, spending, holds, reversal | Identity, payment confirmation, business account mapping and withdrawal policy | Provider integration and reconciliation; no external cash movement | Component-ready: existing [first posting](../integration/README.md#make-your-first-posting) verifies one funding event and identical retry |
| Marketplace balances: seller proceeds and platform fees | Multi-leg balanced posting, separate seller/platform accounts, held funds | Order/fulfilment rules, disputes, payout routing, tax and seller verification | External payout/KYC systems, order state machine and retry-safe outbox | Substantial host work: split entries and atomicity exist, no marketplace/payout product |
| Loyalty points: issue and expire value | Tenant asset scale 0, grant issuance, FEFO spend/refund/expiry | Program rules, earn/redeem pricing, reversibility and customer UI | Expiration worker; keep economically different units/accounts separate | Component-ready: immutable grant lineage explains changes; no loyalty campaign engine |
| Virtual currencies: account in application units | Register asset code/scale; balanced postings across same-asset accounts | Issuance/redemption economics, fraud policy, exchange rates and user presentation | No mixed-asset posting, trading, blockchain custody or consensus | Component-ready for closed-loop records; no exchange/payment network |
| Fintech applications: auditable internal journal | Tenant books, holds, statements and deterministic reconciliation | Regulated workflows, identity/KYC/AML, safeguarding, bank integration and reporting | Security review, legal/regulatory work and strong operations outside package scope | Substantial host work; no compliance/certification claim |
| Customer deposits: track a liability | Debit clearing/asset account, credit customer liability; reverse or post withdrawal | Confirm receipt, ensure bank/ledger reconciliation, interest and deposit terms | Bank/payment source of truth, separate cash custody, recovery controls | Component-ready for records; not a deposit-taking or insured account service |
| Refund management: compensate unused credit or payments | Grant refund for unused/unreserved/unexpired capacity; reversal for full posting or explicit compensation | Provider refund execution, partial cash refund policy, customer eligibility and dispute state | Provider idempotency and host saga/outbox; cash refunds cannot be inferred from grant refund | Component-ready for grant refunds; substantial host work for general payment refunds |
| Revenue sharing: allocate one event across beneficiaries | Multi-entry same-asset posting with stable reference | Share calculation, rounding/remainders, contract versions and settlement | Pricing/calculation library and payout integration; one posting must balance exactly | Component-ready recording, substantial business policy; no automatic revenue-share engine |
| Financial audit: explain recorded changes | Journal reads, reversal relations, bounded statements, grant lineage and reconciliation results | Export consistency policy, retention, reviewer workflow, evidence signing and formal reports | Freeze/quiesce or validate concurrent backdating; privileged SQL/backups remain trusted | Useful technical evidence; no independent auditor attestation or tamper-proof ledger |
| Multi-tenant SaaS: isolate embedded customer books | Stable UUIDv7 provisioning, scoped services/RLS overlay and shared host unit of work | Customer signup, entitlement, billing, tenant lifecycle and resource isolation | Separate runtime/auth/operator credentials; per-process limits need distributed enforcement at scale | Component-ready: tenant/provisioning/security integration suites cover selected isolation and replay cases |

## Wallet and deposit example

Use the existing [first-posting walkthrough](../integration/README.md#make-your-first-posting), rather
than maintaining a second funding recipe. It creates a ledger and clearing/wallet accounts, posts
1,000 USD minor units, retries the exact command, checks two entries and compares trial balance.
This represents a confirmed funding event supplied by the host; it does not charge a card.
For service-level embedding, see the [public API example](../integration/public-api.md#composition-example).

## AI credit / prepaid reservation example

Run on an isolated self-hosted installation after obtaining an ADMIN bearer token as described in the
[integration walkthrough](../integration/README.md). Supply `BORECOUNT_TOKEN` privately in the shell;
optional `BORECOUNT_URL` defaults to local port 8082. The script registers or checks a scale-0 asset,
issues 1,000 units, reserves 200, captures 100, voids the remaining 100, then refunds 100 unused units.
It exercises real API routes; token pricing, inference and external payment refund are host concerns.
Each run creates fresh accounts; preserve posting references and resource IDs for ambiguous retries.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
const token = process.env.BORECOUNT_TOKEN;
if (!token) throw new Error('BORECOUNT_TOKEN is required');
const base = process.env.BORECOUNT_URL ?? 'http://127.0.0.1:8082';
async function request(method, path, body, status = 200) {
  const response = await fetch(`${base}/v1${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(response.status, status, `${method} ${path}: unexpected status`);
  return response.json();
}
const code = 'AI_CREDIT';
const where = encodeURIComponent(JSON.stringify({ code: { eq: code } }));
const assets = await request('GET', `/assets?where=${where}`);
if (assets.data.length) assert.equal(assets.data[0].scale, 0);
else await request('POST', '/assets', { code, scale: 0 }, 201);
const ledger = await request('POST', '/ledgers', { name: 'Prepaid AI credits' }, 201);
async function account(name, side, grant_enabled = false) {
  return request('POST', '/accounts', {
    ledger_id: ledger.id, name, currency: code, side,
    overdraft_policy: 'DISALLOW', grant_enabled,
  }, 201);
}
const funding = await account('Credit funding', 'DEBIT');
const credits = await account('Customer credits', 'CREDIT', true);
const consumed = await account('Consumed credits', 'CREDIT');
const grant = await request('POST', '/credit-grants', {
  ledger_id: ledger.id, account_id: credits.id, funding_account_id: funding.id,
  reference: `grant:${ledger.id}`, amount_minor: '1000',
}, 201);
const hold = await request('POST', '/holds', {
  ledger_id: ledger.id, currency: code, reference: `job-reserve:${ledger.id}`,
  entries: [
    { account_id: credits.id, signed_amount_minor: '200', currency: code },
    { account_id: consumed.id, signed_amount_minor: '-200', currency: code },
  ],
}, 201);
const captureBody = { reference: `job-capture:${ledger.id}`, amount_minor: '100' };
const capture = await request('POST', `/holds/${hold.hold_id}/commit`, captureBody, 201);
const retry = await request('POST', `/holds/${hold.hold_id}/commit`, captureBody);
assert.equal(retry.transaction_id, capture.transaction_id);
assert.equal(retry.created, false);
await request('POST', `/holds/${hold.hold_id}/void`);
await request('POST', `/credit-grants/${grant.id}/refund`, {
  reference: `unused-refund:${ledger.id}`, amount_minor: '100',
}, 201);
console.log({ grant_id: grant.id, capture_id: capture.transaction_id, retry_created: retry.created });
JS
```

The expected successful response sequence follows the current runtime schemas and
[idempotency contract](../integration/idempotency.md). This new example was statically checked in
the audit; no live host result or elapsed installation time is claimed. Existing grant/hold tests
exercise the underlying financial operations. Production integration still needs a durable job ID,
actual usage measurement and failure/recovery policy.

## Evidence and market research

The repository supports technical suitability claims only. Demand, buyer budgets, competitor
comparisons, willingness to pay and customer acquisition channels require separately dated external
research or interviews. The [commercial feasibility guide](../strategy/commercial-potential.md) describes
possible engineering work without committing the paused project to implementation.
