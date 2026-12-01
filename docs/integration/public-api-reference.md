# Public declaration reference

This is a declaration navigation snapshot of the audited commit, derived from TypeScript module
exports and the manifests’ supported entry points. It records names, field/parameter types and
return types without implementation bodies. [The API guide](./public-api.md) owns usage, runtime,
configuration, error/event semantics and stability. Runtime schemas and [OpenAPI](../../packages/http/openapi/openapi.yaml)
own wire validation; this reference is not a second HTTP contract. Internal declarations absent from
supported exports are deliberately excluded. Some concrete repositories expose transaction helpers
that are absent from core ports; those are existing adapter coupling, not recommended host APIs.

## `packages/core/src/account/available-balance.ts`

[Source](../../packages/core/src/account/available-balance.ts). Entry paths: `@borecount/core`, `@borecount/core/account`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `aggregateAccountEntries` — function | `(entries: readonly BalanceEntry[])` → `{ accountId: string; signedAmountMinor: bigint; debitMinor: bigint; creditMinor: bigint; }[]` |
| `calculateAvailableMinor` — function | `(balance: { side: AccountSide; balanceMinor: bigint; reservedDeltaMinor: bigint; })` → `bigint` |
| `calculateReservationDeltaMinor` — function | `(side: AccountSide, entry: { debitMinor: bigint; creditMinor: bigint })` → `bigint` |

## `packages/core/src/account/entity.ts`

[Source](../../packages/core/src/account/entity.ts). Entry paths: `@borecount/core`, `@borecount/core/account`, `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `AccountSide` — constant/schema | `{ readonly DEBIT: "DEBIT"; readonly CREDIT: "CREDIT"; }` |
| `AccountSide` — type | `(typeof AccountSide)[keyof typeof AccountSide]` |
| `OverdraftPolicy` — constant/schema | `{ readonly ALLOW: "ALLOW"; readonly DISALLOW: "DISALLOW"; }` |
| `OverdraftPolicy` — type | `(typeof OverdraftPolicy)[keyof typeof OverdraftPolicy]` |
| `AccountEntity` — class | `id: string`<br>`tenantId: string`<br>`ledgerId: string`<br>`code: string \| null`<br>`name: string`<br>`side: AccountSide`<br>`overdraftPolicy: OverdraftPolicy`<br>`grantEnabled: boolean`<br>`currency: string`<br>`assetId: string \| null`<br>`balanceMinor: bigint`<br>`createdAt: Date`<br>constructor `(input: { id: string; tenantId: string; ledgerId: string; code?: string \| null; name: string; side: AccountSide; overdraftPolicy?: OverdraftPolicy; grantEnabled?: boolean; currency: string; assetId?: string \| null; balanceMinor: bigint; createdAt: Date; })` |

## `packages/core/src/account/input.interface.ts`

[Source](../../packages/core/src/account/input.interface.ts). Entry paths: `@borecount/core`, `@borecount/core/account`, `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `CreateAccountInput` — interface | `tenantId: string`; `ledgerId: string`; `code?: string \| null`; `name: string`; `side: AccountSide`; `overdraftPolicy?: OverdraftPolicy`; `grantEnabled?: boolean`; `currency: string`; `assetId?: string` |

## `packages/core/src/account/list-filter.ts`

[Source](../../packages/core/src/account/list-filter.ts). Entry paths: `@borecount/core`, `@borecount/core/account`, `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `accountListFilter` — constant/schema | `ListFilter<AccountEntity, "tenantId">` |

## `packages/core/src/account/validators.ts`

[Source](../../packages/core/src/account/validators.ts). Entry paths: `@borecount/core`, `@borecount/core/account`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `validateAccountSide` — function | `(side: string)` → `void` |
| `parseAccountSide` — function | `(side: string)` → `AccountSide` |
| `validateOverdraftPolicy` — function | `(policy: string)` → `void` |
| `parseOverdraftPolicy` — function | `(policy: string)` → `OverdraftPolicy` |

## `packages/core/src/api-key/credentials.ts`

[Source](../../packages/core/src/api-key/credentials.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `generateApiKey` — function | `()` → `string` |

## `packages/core/src/api-key/entity.ts`

[Source](../../packages/core/src/api-key/entity.ts). Entry paths: `@borecount/core`, `@borecount/core/api-key`, `@borecount/core/application`, `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `ApiKeyRole` — constant/schema | `{ readonly ADMIN: "ADMIN"; readonly SERVICE: "SERVICE"; }` |
| `ApiKeyRole` — type | `(typeof ApiKeyRole)[keyof typeof ApiKeyRole]` |
| `ApiKeyEntity` — class | `id: string`<br>`tenantId: string`<br>`name: string`<br>`role: ApiKeyRole`<br>`keyHash: string`<br>`createdAt: Date`<br>`revokedAt: Date \| null`<br>constructor `(input: { id: string; tenantId: string; name: string; role: ApiKeyRole; keyHash: string; createdAt: Date; revokedAt: Date \| null; })` |

## `packages/core/src/api-key/input.interface.ts`

[Source](../../packages/core/src/api-key/input.interface.ts). Entry paths: `@borecount/core`, `@borecount/core/api-key`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `CreateApiKeyInput` — interface | `tenantId: string`; `name: string`; `role: ApiKeyRole`; `keyHash: string` |

## `packages/core/src/api-key/list-filter.ts`

[Source](../../packages/core/src/api-key/list-filter.ts). Entry paths: `@borecount/core`, `@borecount/core/api-key`, `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `apiKeyListFilter` — constant/schema | `ListFilter<ApiKeyEntity, "tenantId" \| "keyHash">` |

## `packages/core/src/application/available-balance.ts`

[Source](../../packages/core/src/application/available-balance.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `assertAvailableBalance` — function | `(account: { id: string; side: AccountSide; overdraftPolicy: OverdraftPolicy; balanceMinor: bigint; reservedDeltaMinor: bigint; })` → `void` |

## `packages/core/src/application/hold-reads.ts`

[Source](../../packages/core/src/application/hold-reads.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `HoldCapture` — interface | `id: string`; `reference: string`; `amountMinor: bigint`; `currency: string`; `createdAt: Date` |
| `HoldCapturesQuery` — interface | extends `PaginationQuery<typeof holdCaptureListFilter>`; `holdId: string` |
| `HoldCreditAllocation` — interface | `id: string`; `holdEntryId: string`; `accountId: string`; `grantId: string`; `amountMinor: bigint`; `createdAt: Date` |
| `HoldCreditAllocationsQuery` — interface | extends `PaginationQuery<typeof holdCreditAllocationListFilter>`; `holdId: string` |
| `HoldEntriesQuery` — interface | extends `PaginationQuery<typeof holdEntryListFilter>`; `holdId: string` |
| `HoldEntry` — interface | `id: string`; `accountId: string`; `signedAmountMinor: bigint`; `currency: string`; `createdAt: Date` |
| `HoldListQuery` — type | `PaginationQuery<typeof holdListFilter>` |
| `HoldSummary` — interface | `id: string`; `ledgerId: string`; `reference: string`; `currency: string`; `description: string \| null`; `state: 'HELD' \| 'APPLIED' \| 'VOIDED'`; `originalAmountMinor: bigint`; `remainingAmountMinor: bigint`; `createdAt: Date`; `appliedAt: Date \| null`; `voidedAt: Date \| null` |
| `holdCaptureListFilter` — constant/schema | `ListFilter<HoldCapture, never>` |
| `holdCreditAllocationListFilter` — constant/schema | `ListFilter<HoldCreditAllocation, never>` |
| `holdEntryListFilter` — constant/schema | `ListFilter<HoldEntry, never>` |
| `holdListFilter` — constant/schema | `ListFilter<HoldListFilterModel, never>` |

## `packages/core/src/application/list-filters.ts`

[Source](../../packages/core/src/application/list-filters.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `MAX_FILTER_IN_VALUES` — constant/schema | `100` |
| `ExactTimestampFilter` — type | `{ readonly exactTimestamp: string }` |
| `FieldFilter` — type | `{ eq?: FilterOperand<T>; ne?: FilterOperand<T>; in?: readonly FilterOperand<NonNullable<T>>[]; } & (NonNullable<T> extends number \| bigint \| Date ? { gt?: FilterOperand<NonNullable<T>>; gte?: FilterOperand<NonNullable<T>>; lt?: FilterOperand<NonNullable<T>>; lte?: FilterOperand<NonNullable<T>>; } : unknown)` |
| `PersistedFilterModel` — type | `Omit<T, K> & { [P in K]: NonNullable<T[P]>; }` |
| `ListFilterPolicy` — type | `readonly string[]` |
| `ListFilter` — interface | extends `ReadonlyArray<Excluded>`; `readonly [filterModel]?: Model` |
| `defineListFilter` — function | `()` → `<const Excluded extends readonly Extract<keyof Model, string>[]>(excluded: Excluded) => ListFilter<Model, Excluded[number]>` |
| `WhereFor` — type | `Policy extends ListFilter<infer Model, infer Excluded> ? { [K in Exclude<ScalarKeys<Model>, Excluded \| 'tenantId'>]?: FieldFilter< FilterValue<Model[K]> >; } : never` |
| `isExactTimestampFilter` — function | `(value: unknown)` → `boolean` |
| `validateListWhere` — function | `(policy: ListFilterPolicy, where: unknown)` → `void` |
| `serializeListWhere` — function | `(where: unknown)` → `string` |

## `packages/core/src/application/pagination-query.ts`

[Source](../../packages/core/src/application/pagination-query.ts). Entry paths: `@borecount/core/application`, `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `MAX_PAGE_LIMIT` — constant/schema | `200` |
| `validatePaginationQuery` — function | `(query: BasePaginationQuery)` → `void` |

## `packages/core/src/application/repositories.interface.ts`

[Source](../../packages/core/src/application/repositories.interface.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `AdjustmentRepository` — interface | create `(direction: AdjustmentDirection, input: CreateAdjustmentInput)` → `Promise<AdjustmentResult>` |
| `CreditGrantRepository` — interface | create `(input: CreateCreditGrantInput)` → `Promise<CreditGrantResult>`; reverse `(input: ReverseCreditGrantInput)` → `Promise<CreditGrantResult>`; refund `(input: RefundCreditGrantInput)` → `Promise<CreditGrantRefundResult>`; findById `(tenantId: string, grantId: string)` → `Promise<CreditGrant \| null>`; getBalance `(tenantId: string, accountId: string)` → `Promise<CreditBalance>`; list `(query: CreditGrantListQuery)` → `Promise<PaginatedResult<CreditGrant>>`; listLots `(query: CreditLotListQuery)` → `Promise<PaginatedResult<CreditGrantLotBalance>>`; listLineage `(query: CreditLineageQuery)` → `Promise<PaginatedResult<CreditGrantLineage>>`; previewExpirations `(input: ProcessCreditGrantExpirationsInput)` → `Promise<CreditGrantExpirationResult>`; runExpirations `(input: ProcessCreditGrantExpirationsInput)` → `Promise<CreditGrantExpirationResult>` |
| `AssetRepository` — interface | create `(input: CreateAssetInput)` → `Promise<Asset>`; findById `(tenantId: string, assetId: string)` → `Promise<Asset \| null>`; list `(query: PaginationQuery<typeof assetListFilter>)` → `Promise<PaginatedResult<Asset>>` |
| `LedgerRepository` — interface | create `(input: CreateLedgerInput)` → `Promise<LedgerEntity>`; findById `(tenantId: string, ledgerId: string)` → `Promise<LedgerEntity \| null>`; list `(query: PaginationQuery<typeof ledgerListFilter>)` → `Promise<PaginatedResult<LedgerEntity>>` |
| `ApiKeyRepository` — interface | findActiveByHash `(keyHash: string)` → `Promise<ApiKeyEntity \| null>`; findById `(apiKeyId: string)` → `Promise<ApiKeyEntity \| null>`; create `(input: CreateApiKeyInput)` → `Promise<ApiKeyEntity>`; list `(query: PaginationQuery<typeof apiKeyListFilter>)` → `Promise<PaginatedResult<ApiKeyEntity>>`; revoke `(tenantId: string, apiKeyId: string)` → `Promise<boolean>` |
| `AccountRepository` — interface | create `(input: CreateAccountInput)` → `Promise<AccountEntity>`; findById `(tenantId: string, accountId: string)` → `Promise<AccountEntity \| null>`; list `(query: AccountPaginationQuery)` → `Promise<PaginatedResult<AccountEntity>>` |
| `TransactionApplicationRepository` — interface | create `(input: CreateTransactionInput)` → `Promise<CreateTransactionResult>`; createBulk `(input: BulkCreateTransactionInput)` → `Promise<BulkCreateTransactionResult>`; reverse `(input: ReverseTransactionInput)` → `Promise<ReverseTransactionResult>`; correct `(input: CorrectTransactionInput)` → `Promise<CorrectTransactionResult>`; findById `(tenantId: string, transactionId: string)` → `Promise<TransactionEntity \| null>`; list `(query: TransactionPaginationQuery)` → `Promise<PaginatedResult<TransactionEntity>>`; listEntries `(query: PaginationQuery<typeof entryListFilter>)` → `Promise<PaginatedResult<EntryEntity>>` |
| `HoldApplicationRepository` — interface | create `(input: CreateHoldInput)` → `Promise<CreateHoldResult>`; commit `(input: CommitHoldInput)` → `Promise<CommitHoldResult>`; void `(input: VoidHoldInput)` → `Promise<VoidHoldResult>`; findById `(tenantId: string, holdId: string)` → `Promise<HoldSummary \| null>`; list `(query: HoldListQuery)` → `Promise<PaginatedResult<HoldSummary>>`; listEntries `(query: HoldEntriesQuery)` → `Promise<PaginatedResult<HoldEntry>>`; listCaptures `(query: HoldCapturesQuery)` → `Promise<PaginatedResult<HoldCapture>>`; listCreditAllocations `(query: HoldCreditAllocationsQuery)` → `Promise<PaginatedResult<HoldCreditAllocation>>` |
| `BalanceApplicationRepository` — interface | getTrialBalance `(query: LedgerTrialBalanceQuery)` → `Promise<TrialBalance>`; getAt `(query: BalanceAtQuery)` → `Promise<HistoricalBalance>`; listHistory `(query: BalanceHistoryQuery)` → `Promise<PaginatedResult<BalanceSnapshotEvent>>` |
| `StatementRepository` — interface | getAccountStatement `(query: AccountStatementQuery)` → `Promise<AccountStatement>`; getCreditLotStatement `(query: CreditLotStatementQuery)` → `Promise<CreditLotStatement>` |
| `ReconciliationApplicationRepository` — interface | ingest `(input: IngestReconRecordsInput)` → `Promise<ReconUpload>`; getUpload `(tenantId: string, uploadId: string)` → `Promise<ReconUpload \| null>`; listUploads `(query: PaginationQuery<typeof reconUploadListFilter>)` → `Promise<PaginatedResult<ReconUpload>>`; listRuns `(query: PaginationQuery<typeof reconRunListFilter>)` → `Promise<PaginatedResult<ReconRunSummary>>`; listRecords `(query: ReconRecordPaginationQuery)` → `Promise<PaginatedResult<ReconRecordListItem> \| null>`; createRule `(input: CreateReconRuleInput)` → `Promise<ReconRule>`; listRules `(query: PaginationQuery<typeof reconRuleListFilter>)` → `Promise<PaginatedResult<ReconRule>>`; listResults `(query: ReconResultPaginationQuery)` → `Promise<PaginatedResult<ReconResult> \| null>`; getRule `(tenantId: string, ruleId: string)` → `Promise<ReconRule \| null>`; run `(input: RunReconInput)` → `Promise<ReconRun>`; getRun `(tenantId: string, runId: string)` → `Promise<ReconRun \| null>` |

## `packages/core/src/application/services/account-service.ts`

[Source](../../packages/core/src/application/services/account-service.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `AccountService` — class | constructor `(private readonly repository: AccountRepository)`<br>create `(input: CreateAccountInput)` → `Promise<AccountEntity>`<br>getById `(tenantId: string, accountId: string)` → `Promise<AccountEntity>`<br>list `(query: AccountPaginationQuery)` → `Promise<PaginatedResult<AccountEntity>>` |

## `packages/core/src/application/services/adjustment-service.ts`

[Source](../../packages/core/src/application/services/adjustment-service.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `AdjustmentService` — class | constructor `(private readonly repository: AdjustmentRepository)`<br>credit `(input: CreateAdjustmentInput)` → `Promise<AdjustmentResult>`<br>debit `(input: CreateAdjustmentInput)` → `Promise<AdjustmentResult>` |

## `packages/core/src/application/services/api-key-service.ts`

[Source](../../packages/core/src/application/services/api-key-service.ts). Entry paths: `@borecount/core`, `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `ApiKeyService` — class | constructor `(repository: ApiKeyRepository)`<br>authenticate `(rawApiKey: string)` → `Promise<AuthContext>`<br>createApiKey `(actor: AuthContext, input: CreateApiKeyRequestInput)` → `Promise<CreateApiKeyResult>`<br>listApiKeys `(actor: AuthContext, query: Omit<PaginationQuery<typeof apiKeyListFilter>, 'tenantId'>)` → `Promise<PaginatedResult<ApiKeyEntity>>`<br>revokeApiKey `(actor: AuthContext, apiKeyId: string)` → `Promise<void>`<br>assertAccessTokenIsActive `(context: AuthContext)` → `Promise<void>` |

## `packages/core/src/application/services/application-services.interface.ts`

[Source](../../packages/core/src/application/services/application-services.interface.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `ApplicationServices` — interface | `accounts: AccountService`; `adjustments: AdjustmentService`; `assets: AssetService`; `apiKeys: ApiKeyService`; `balances: BalanceService`; `creditGrants: CreditGrantService`; `holds: HoldService`; `ledgers: LedgerService`; `reconciliation: ReconciliationService`; `statements: StatementService`; `transactions: TransactionService` |

## `packages/core/src/application/services/asset-service.ts`

[Source](../../packages/core/src/application/services/asset-service.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `AssetService` — class | constructor `(private readonly repository: AssetRepository)`<br>create `(input: CreateAssetInput)` → `Promise<Asset>`<br>getById `(tenantId: string, assetId: string)` → `Promise<Asset>`<br>list `(query: PaginationQuery<typeof assetListFilter>)` → `Promise<PaginatedResult<Asset>>` |

## `packages/core/src/application/services/balance-service.ts`

[Source](../../packages/core/src/application/services/balance-service.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `BalanceService` — class | constructor `(private readonly repository: BalanceApplicationRepository)`<br>getTrialBalance `(query: LedgerTrialBalanceQuery)` → `Promise<TrialBalance>`<br>getAt `(query: BalanceAtQuery)` → `Promise<HistoricalBalance>`<br>listHistory `(query: BalanceHistoryQuery)` → `Promise<PaginatedResult<BalanceSnapshotEvent>>` |

## `packages/core/src/application/services/credit-grant-service.ts`

[Source](../../packages/core/src/application/services/credit-grant-service.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `CreditGrantService` — class | constructor `(private readonly repository: CreditGrantRepository)`<br>create `(input: CreateCreditGrantInput)` → `Promise<CreditGrantResult>`<br>reverse `(input: ReverseCreditGrantInput)` → `Promise<CreditGrantResult>`<br>refund `(input: RefundCreditGrantInput)` → `Promise<CreditGrantRefundResult>`<br>getById `(tenantId: string, grantId: string)` → `Promise<CreditGrant>`<br>getBalance `(tenantId: string, accountId: string)` → `Promise<CreditBalance>`<br>list `(query: CreditGrantListQuery)` → `Promise<PaginatedResult<CreditGrant>>`<br>listLots `(query: CreditLotListQuery)` → `Promise<PaginatedResult<CreditGrantLotBalance>>`<br>listLineageByGrant `(query: CreditLineageQuery & { grantId: string })` → `Promise<PaginatedResult<CreditGrantLineage>>`<br>listLineageByTransaction `(query: CreditLineageQuery & { transactionId: string })` → `Promise<PaginatedResult<CreditGrantLineage>>`<br>previewExpirations `(input: ProcessCreditGrantExpirationsInput)` → `Promise<CreditGrantExpirationResult>`<br>runExpirations `(input: ProcessCreditGrantExpirationsInput)` → `Promise<CreditGrantExpirationResult>` |

## `packages/core/src/application/services/hold-service.ts`

[Source](../../packages/core/src/application/services/hold-service.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `HoldService` — class | constructor `(private readonly repository: HoldApplicationRepository)`<br>getById `(tenantId: string, holdId: string)` → `Promise<HoldSummary>`<br>list `(query: HoldListQuery)` → `Promise<PaginatedResult<HoldSummary>>`<br>listEntries `(query: HoldEntriesQuery)` → `Promise<PaginatedResult<HoldEntry>>`<br>listCaptures `(query: HoldCapturesQuery)` → `Promise<PaginatedResult<HoldCapture>>`<br>listCreditAllocations `(query: HoldCreditAllocationsQuery)` → `Promise<PaginatedResult<HoldCreditAllocation>>`<br>create `(input: CreateHoldInput)` → `Promise<CreateHoldResult>`<br>commit `(input: CommitHoldInput)` → `Promise<CommitHoldResult>`<br>void `(input: VoidHoldInput)` → `Promise<VoidHoldResult>` |

## `packages/core/src/application/services/ledger-service.ts`

[Source](../../packages/core/src/application/services/ledger-service.ts). Entry paths: `@borecount/core`, `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `LedgerService` — class | constructor `(private readonly repository: LedgerRepository)`<br>create `(input: CreateLedgerInput)` → `Promise<LedgerEntity>`<br>getById `(tenantId: string, id: string)` → `Promise<LedgerEntity>`<br>list `(query: PaginationQuery<typeof ledgerListFilter>)` → `Promise<PaginatedResult<LedgerEntity>>` |

## `packages/core/src/application/services/reconciliation-service.ts`

[Source](../../packages/core/src/application/services/reconciliation-service.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `ReconciliationService` — class | constructor `(private readonly repository: ReconciliationApplicationRepository)`<br>getUpload `(tenantId: string, uploadId: string)` → `Promise<ReconUpload>`<br>listUploads `(query: PaginationQuery<typeof reconUploadListFilter>)` → `Promise<PaginatedResult<ReconUpload>>`<br>listRuns `(query: PaginationQuery<typeof reconRunListFilter>)` → `Promise<PaginatedResult<ReconRunSummary>>`<br>listRecords `(query: ReconRecordPaginationQuery)` → `Promise<PaginatedResult<ReconRecordListItem>>`<br>ingest `(input: IngestReconRecordsInput)` → `Promise<ReconUpload>`<br>createRule `(input: CreateReconRuleInput)` → `Promise<ReconRule>`<br>listRules `(query: PaginationQuery<typeof reconRuleListFilter>)` → `Promise<PaginatedResult<ReconRule>>`<br>listResults `(query: ReconResultPaginationQuery)` → `Promise<PaginatedResult<ReconResult>>`<br>run `(input: RunReconInput)` → `Promise<ReconRun>`<br>getRun `(tenantId: string, runId: string)` → `Promise<ReconRun>` |

## `packages/core/src/application/services/statement-service.ts`

[Source](../../packages/core/src/application/services/statement-service.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `StatementService` — class | constructor `(private readonly repository: StatementRepository)`<br>getAccountStatement `(query: AccountStatementQuery)` → `Promise<AccountStatement>`<br>getCreditLotStatement `(query: CreditLotStatementQuery)` → `Promise<CreditLotStatement>` |

## `packages/core/src/application/services/transaction-service.ts`

[Source](../../packages/core/src/application/services/transaction-service.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `TransactionService` — class | constructor `(private readonly repository: TransactionApplicationRepository)`<br>create `(input: CreateTransactionInput)` → `Promise<CreateTransactionResult>`<br>createBulk `(input: BulkCreateTransactionInput)` → `Promise<BulkCreateTransactionResult>`<br>reverse `(input: ReverseTransactionInput)` → `Promise<ReverseTransactionResult>`<br>correct `(input: CorrectTransactionInput)` → `Promise<CorrectTransactionResult>`<br>list `(query: TransactionPaginationQuery)` → `Promise<PaginatedResult<TransactionEntity>>`<br>getById `(tenantId: string, transactionId: string)` → `Promise<TransactionEntity>`<br>listEntries `(query: PaginationQuery<typeof entryListFilter>)` → `Promise<PaginatedResult<EntryEntity>>` |

## `packages/core/src/application/types.ts`

[Source](../../packages/core/src/application/types.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `Tenant` — type | `TenantEntity` |
| `Asset` — interface | `id: string`; `tenantId: string`; `code: string`; `scale: number`; `createdAt: Date` |
| `assetListFilter` — constant/schema | `ListFilter<Asset, "tenantId">` |
| `CreateAssetInput` — interface | `tenantId: string`; `code: string`; `scale: number` |
| `CreateCreditGrantInput` — interface | `tenantId: string`; `ledgerId: string`; `accountId: string`; `fundingAccountId: string`; `reference: string`; `externalReference?: string \| null`; `amountMinor: bigint`; `expiresAt?: Date \| null` |
| `CreditGrant` — interface | `id: string`; `tenantId: string`; `ledgerId: string`; `accountId: string`; `fundingAccountId: string`; `assetId: string`; `reference: string`; `externalReference: string \| null`; `amountMinor: bigint`; `transactionId: string`; `createdAt: Date`; `expiresAt: Date \| null`; `reversedByTransactionId: string \| null` |
| `creditGrantListFilter` — constant/schema | `ListFilter<CreditGrant, "tenantId" \| "assetId" \| "amountMinor" \| "reversedByTransactionId">` |
| `CreditGrantResult` — interface | `grant: CreditGrant`; `created: boolean` |
| `ReverseCreditGrantInput` — interface | `tenantId: string`; `grantId: string`; `reference: string` |
| `RefundCreditGrantInput` — interface | extends `ReverseCreditGrantInput`; `amountMinor: bigint` |
| `CreditGrantRefundResult` — interface | `grantId: string`; `transactionId: string`; `amountMinor: bigint`; `created: boolean` |
| `CreditGrantLotBalance` — interface | `grantId: string`; `reference: string`; `externalReference: string \| null`; `createdAt: Date`; `expiresAt: Date \| null`; `grantedMinor: bigint`; `reversedMinor: bigint`; `consumedMinor: bigint`; `compensatedMinor: bigint`; `expiredMinor: bigint`; `remainingMinor: bigint` |
| `CreditBalance` — interface | `accountId: string`; `assetId: string`; `ledgerBalanceMinor: bigint`; `remainingMinor: bigint` |
| `CreditGrantListQuery` — interface | extends `PaginationQuery<typeof creditGrantListFilter>`; `accountId?: string`; `reference?: string`; `externalReference?: string` |
| `CreditLotListQuery` — interface | extends `PaginationQuery<typeof creditGrantListFilter>`; `accountId: string` |
| `CreditLineageQuery` — interface | extends `PaginationQuery<typeof creditLineageListFilter>`; `grantId?: string`; `transactionId?: string` |
| `CreditGrantLineageKind` — type | `'CONSUMPTION' \| 'COMPENSATION' \| 'EXPIRATION' \| 'REFUND'` |
| `CreditGrantLineage` — interface | `grantId: string`; `entryId: string`; `transactionId: string`; `kind: CreditGrantLineageKind`; `amountMinor: bigint`; `createdAt: Date` |
| `creditLineageListFilter` — constant/schema | `ListFilter<CreditGrantLineage, never>` |
| `ProcessCreditGrantExpirationsInput` — interface | `tenantId: string`; `asOf: Date`; `limit: number` |
| `CreditGrantExpirationItem` — interface | `grantId: string`; `accountId: string`; `fundingAccountId: string`; `expiresAt: Date`; `amountMinor: bigint`; `cumulativeExpiredMinor: bigint`; `transactionId: string \| null` |
| `CreditGrantExpirationResult` — interface | `asOf: Date`; `items: CreditGrantExpirationItem[]` |
| `AdjustmentDirection` — type | `'CREDIT' \| 'DEBIT'` |
| `CreateAdjustmentInput` — interface | `tenantId: string`; `ledgerId: string`; `accountId: string`; `offsetAccountId: string`; `reference: string`; `amountMinor: bigint`; `description: string`; `reasonCode: string`; `actorId: string`; `attributes?: JsonObject` |
| `AdjustmentResult` — interface | `transactionId: string`; `created: boolean` |
| `Ledger` — type | `LedgerEntity` |
| `CreateTransactionInput` — type | `Omit<CreateTransactionCommand, 'id'>` |
| `CreateTransactionResult` — interface | `transactionId: string`; `created: boolean` |
| `BulkCreateTransactionInput` — interface | `tenantId: string`; `transactions: CreateTransactionInput[]` |
| `BulkCreateTransactionItemResult` — interface | `reference: string`; `transactionId: string`; `created: boolean` |
| `BulkCreateTransactionResult` — interface | `createdCount: number`; `idempotentCount: number`; `transactions: BulkCreateTransactionItemResult[]` |
| `ReverseTransactionInput` — interface | `tenantId: string`; `transactionId: string`; `reference: string`; `description?: string` |
| `ReverseTransactionResult` — interface | `transactionId: string`; `created: boolean` |
| `CorrectTransactionInput` — interface | `tenantId: string`; `transactionId: string`; `reversalReference: string`; `correctedReference: string`; `description?: string`; `entries: HoldEntryInput[]` |
| `CorrectTransactionResult` — interface | `reversalTransactionId: string`; `correctedTransactionId: string`; `created: boolean` |
| `HoldEntryInput` — interface | `accountId: string`; `signedAmountMinor: bigint`; `currency: string` |
| `CreateHoldInput` — interface | `tenantId: string`; `ledgerId: string`; `reference: string`; `currency: string`; `description?: string`; `entries: HoldEntryInput[]` |
| `CreateHoldResult` — interface | `holdId: string`; `created: boolean`; `state: 'HELD' \| 'APPLIED' \| 'VOIDED'`; `remainingAmountMinor: bigint` |
| `CommitHoldInput` — interface | `tenantId: string`; `holdId: string`; `reference: string`; `amountMinor?: bigint` |
| `CommitHoldResult` — interface | `holdId: string`; `state: 'HELD' \| 'APPLIED' \| 'VOIDED'`; `remainingAmountMinor: bigint`; `transactionId: string`; `created: boolean` |
| `VoidHoldInput` — interface | `tenantId: string`; `holdId: string` |
| `VoidHoldResult` — interface | `holdId: string`; `state: 'VOIDED'`; `remainingAmountMinor: bigint`; `voided: boolean` |
| `BasePaginationQuery` — interface | `tenantId: string`; `limit: number`; `cursor?: string` |
| `PaginationQuery` — interface | extends `BasePaginationQuery`; `where?: WhereFor<Policy>` |
| `AccountPaginationQuery` — interface | extends `PaginationQuery<typeof accountListFilter>`; `ledgerId?: string` |
| `TransactionPaginationQuery` — interface | extends `PaginationQuery<typeof transactionListFilter>`; `ledgerId?: string` |
| `PaginatedResult` — interface | `data: T[]`; `nextCursor: string \| null` |
| `TrialBalanceAccount` — interface | `accountId: string`; `code: string \| null`; `name: string`; `normalBalance: AccountSide`; `balanceMinor: bigint`; `balanceSide: AccountSide` |
| `TrialBalance` — interface | `ledgerId: string`; `accounts: TrialBalanceAccount[]`; `totalDebitsMinor: bigint`; `totalCreditsMinor: bigint` |
| `LedgerTrialBalanceQuery` — interface | `tenantId: string`; `ledgerId: string` |
| `BalanceAtQuery` — interface | `tenantId: string`; `accountId: string`; `at: Date` |
| `HistoricalBalance` — interface | `tenantId: string`; `accountId: string`; `at: Date`; `postedMinor: bigint`; `reservedDeltaMinor: bigint`; `availableMinor: bigint` |
| `BalanceSnapshotEvent` — interface | `id: string`; `tenantId: string`; `ledgerId: string`; `accountId: string`; `eventType: 'TX_APPLIED' \| 'HOLD_CREATED' \| 'HOLD_COMMITTED' \| 'HOLD_VOIDED' \| 'ADJUSTMENT'`; `sourceId: string`; `postedMinor: bigint`; `reservedDeltaMinor: bigint`; `effectiveAt: Date`; `createdAt: Date` |
| `balanceHistoryListFilter` — constant/schema | `ListFilter<BalanceSnapshotEvent, "tenantId">` |
| `BalanceHistoryQuery` — interface | extends `PaginationQuery<typeof balanceHistoryListFilter>`; `accountId: string`; `from: Date`; `to: Date` |
| `StatementBalance` — interface | `postedMinor: bigint`; `reservedDeltaMinor: bigint`; `availableMinor: bigint` |
| `AccountStatementQuery` — interface | extends `PaginationQuery`; `accountId: string`; `from: Date`; `asOf: Date` |
| `StatementMovement` — interface | `id: string`; `eventType: BalanceSnapshotEvent['eventType']`; `sourceId: string`; `postedDeltaMinor: bigint`; `reservedDeltaMinor: bigint`; `availableDeltaMinor: bigint`; `effectiveAt: Date`; `createdAt: Date` |
| `AccountStatement` — interface | `accountId: string`; `assetId: string`; `from: Date`; `asOf: Date`; `opening: StatementBalance`; `closing: StatementBalance`; `data: StatementMovement[]`; `nextCursor: string \| null` |
| `CREDIT_LOT_MOVEMENT_KINDS` — constant/schema | `readonly ["ISSUANCE", "REVERSAL", "CONSUMPTION", "COMPENSATION", "EXPIRATION", "REFUND", "HOLD_RESERVED", "HOLD_RELEASED"]` |
| `CreditLotMovementKind` — type | `(typeof CREDIT_LOT_MOVEMENT_KINDS)[number]` |
| `CreditLotStatementQuery` — interface | extends `AccountStatementQuery`; `grantId?: string` |
| `CreditLotMovement` — interface | `id: string`; `grantId: string`; `kind: CreditLotMovementKind`; `sourceTransactionId: string \| null`; `sourceHoldId: string \| null`; `availableDeltaMinor: bigint`; `remainingMinor: bigint`; `reservedMinor: bigint`; `availableMinor: bigint`; `effectiveAt: Date`; `createdAt: Date` |
| `CreditLotStatement` — interface | `accountId: string`; `assetId: string`; `grantId: string \| null`; `from: Date`; `asOf: Date`; `openingAvailableMinor: bigint`; `closingAvailableMinor: bigint`; `data: CreditLotMovement[]`; `nextCursor: string \| null` |
| `ReconRecordInput` — type | `{ externalId: string; amountMinor: bigint; currency: string; reference: string; description?: string \| null; occurredAt: Date; raw?: UnknownRecord \| null; }` |
| `IngestReconRecordsInput` — interface | `tenantId: string`; `source: string`; `records: ReconRecordInput[]` |
| `ReconUpload` — interface | `id: string`; `tenantId: string`; `source: string`; `recordCount: number`; `createdAt: Date` |
| `reconUploadListFilter` — constant/schema | `ListFilter<ReconUpload, "tenantId" \| "recordCount">` |
| `ReconRunSummary` — type | `Omit<ReconRun, 'results'>` |
| `ReconRecordListItem` — type | `Omit<ReconRecord, 'raw'>` |
| `reconRunListFilter` — constant/schema | `ListFilter<ReconRunSummary, "tenantId" \| "strategy" \| "dryRun" \| "matchedCount" \| "unmatchedExternalCount" \| "unmatchedInternalCount" \| "mismatchedCount" \| "conflictCount" \| "completedAt">` |
| `ReconRecordPaginationQuery` — interface | extends `PaginationQuery`; `uploadId: string` |
| `CreateReconRuleInput` — interface | `tenantId: string`; `name: string`; `description?: string \| null`; `criteria: ReconMatchCriterion[]` |
| `RunReconInput` — interface | `tenantId: string`; `ledgerId: string`; `uploadId: string`; `matchingRuleIds: string[]`; `strategy: ReconStrategy`; `dryRun?: boolean` |
| `ReconResult` — interface | `id: string`; `runId: string`; `externalRecordId: string \| null`; `externalId: string \| null`; `transactionId: string \| null`; `status: ReconResultStatus`; `reason: string`; `candidateTransactionIds: string[]`; `createdAt: Date` |
| `reconResultListFilter` — constant/schema | `ListFilter<ReconResult, "candidateTransactionIds">` |
| `ReconResultPaginationQuery` — interface | extends `PaginationQuery<typeof reconResultListFilter>`; `runId: string` |
| `ReconRun` — interface | `id: string`; `tenantId: string`; `ledgerId: string`; `uploadId: string`; `matchingRuleIds: string[]`; `strategy: ReconStrategy`; `status: ReconRunStatus`; `dryRun: boolean`; `matchedCount: number`; `unmatchedExternalCount: number`; `unmatchedInternalCount: number`; `mismatchedCount: number`; `conflictCount: number`; `startedAt: Date`; `completedAt: Date \| null`; `results: ReconResult[]` |
| `AuthContext` — interface | `apiKeyId: string`; `tenantId: string`; `role: ApiKeyRole` |
| `CreateApiKeyRequestInput` — type | `Omit<CreateApiKeyInput, 'keyHash'>` |
| `CreateApiKeyResult` — interface | `apiKey: string`; `key: ApiKeyEntity` |

## `packages/core/src/application/unit-of-work.ts`

[Source](../../packages/core/src/application/unit-of-work.ts). Entry paths: `@borecount/core/application`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `ApplicationUnitOfWorkContext` — interface | extends `UnitOfWorkContext`; `readonly services: ApplicationServices` |
| `ApplicationUnitOfWork` — type | `UnitOfWork<ApplicationUnitOfWorkContext>` |

## `packages/core/src/base/clock.ts`

[Source](../../packages/core/src/base/clock.ts). Entry paths: `@borecount/core`, `@borecount/core/base`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `Clock` — interface | now `()` → `Date` |
| `SystemClock` — class | now `()` → `Date` |

## `packages/core/src/base/id.ts`

[Source](../../packages/core/src/base/id.ts). Entry paths: `@borecount/core`, `@borecount/core/base`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `Id` — class | `value: string`<br>toString `()` → `string` |
| `TenantId` — class | constructor `(value: string)` |
| `LedgerId` — class | constructor `(value: string)` |
| `AccountId` — class | constructor `(value: string)` |
| `TransactionId` — class | constructor `(value: string)` |

## `packages/core/src/base/json.ts`

[Source](../../packages/core/src/base/json.ts). Entry paths: `@borecount/core`, `@borecount/core/base`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `JsonPrimitive` — type | `string \| number \| boolean \| null` |
| `JsonValue` — type | `JsonPrimitive \| JsonObject \| JsonArray` |
| `JsonObject` — interface | `[key: string]: JsonValue` |
| `JsonArray` — type | `JsonValue[]` |

## `packages/core/src/base/money.ts`

[Source](../../packages/core/src/base/money.ts). Entry paths: `@borecount/core`, `@borecount/core/base`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `Money` — class | `amountMinor: bigint`<br>`currency: string`<br>of `(amountMinor: bigint, currency: string)` → `Money`<br>add `(other: Money)` → `Money`<br>negate `()` → `Money` |

## `packages/core/src/base/object.ts`

[Source](../../packages/core/src/base/object.ts). Entry paths: `@borecount/core`, `@borecount/core/base`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `UnknownRecord` — type | `Record<string, unknown>` |

## `packages/core/src/base/result.ts`

[Source](../../packages/core/src/base/result.ts). Entry paths: `@borecount/core`, `@borecount/core/base`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `Result` — type | `Ok<T> \| Err<E>` |
| `Result` — constant/schema | `{ ok: <T>(value: T) => Ok<T>; err: <E extends DomainError>(error: E) => Err<E>; }` |
| `Ok` — class | `ok: true`<br>constructor `(public readonly value: T)` |
| `Err` — class | `ok: false`<br>constructor `(public readonly error: E)` |

## `packages/core/src/base/string.ts`

[Source](../../packages/core/src/base/string.ts). Entry paths: `@borecount/core`, `@borecount/core/base`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `isNonEmptyString` — function | `(value: unknown)` → `boolean` |

## `packages/core/src/base/unit-of-work.ts`

[Source](../../packages/core/src/base/unit-of-work.ts). Entry paths: `@borecount/core`, `@borecount/core/base`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `UnitOfWorkContext` — interface | `readonly tenantId: TenantId` |
| `UnitOfWork` — interface | run `(tenantId: TenantId, work: (context: Context) => Promise<T>)` → `Promise<T>` |

## `packages/core/src/base/uuid.ts`

[Source](../../packages/core/src/base/uuid.ts). Entry paths: `@borecount/core`, `@borecount/core/base`, `@borecount/http`, `@borecount/http/validation-utils`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `UUID_PATTERN` — constant/schema | `RegExp` |
| `isUuid` — function | `(value: unknown)` → `boolean` |
| `isUuidV7` — function | `(value: unknown)` → `boolean` |
| `generateUuidV7` — function | `(now: Date)` → `string` |

## `packages/core/src/credit-grant/policy.ts`

[Source](../../packages/core/src/credit-grant/policy.ts). Entry paths: `@borecount/core`, `@borecount/core/credit-grant`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `validateCreditGrant` — function | `(input: { amountMinor: bigint })` → `void` |
| `creditGrantRemaining` — function | `(input: { grantedMinor: bigint; reversedMinor: bigint; consumedMinor?: bigint; compensatedMinor?: bigint; expiredMinor?: bigint; })` → `bigint` |

## `packages/core/src/entry/entity.ts`

[Source](../../packages/core/src/entry/entity.ts). Entry paths: `@borecount/core`, `@borecount/core/entry`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `EntryEntity` — class | `id: string \| null`<br>`transactionId: string \| null`<br>`accountId: AccountId`<br>`money: Money`<br>`assetId: string \| null`<br>`createdAt: Date \| null`<br>constructor `(input: { id?: string \| null; transactionId?: string \| null; accountId: AccountId; money: Money; assetId?: string \| null; createdAt?: Date \| null; })` |

## `packages/core/src/entry/input.interface.ts`

[Source](../../packages/core/src/entry/input.interface.ts). Entry paths: `@borecount/core`, `@borecount/core/entry`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `TransactionEntryInput` — interface | `accountId: string`; `signedAmountMinor: bigint`; `currency: string`; `assetId?: string \| null` |
| `CreateEntryInput` — interface | extends `TransactionEntryInput`; `transactionId: string` |

## `packages/core/src/entry/list-filter.ts`

[Source](../../packages/core/src/entry/list-filter.ts). Entry paths: `@borecount/core`, `@borecount/core/application`, `@borecount/core/entry`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `entryListFilter` — constant/schema | `ListFilter<Omit<EntryEntity, "id" \| "createdAt" \| "transactionId"> & { readonly id: string; readonly createdAt: Date; readonly transactionId: string; } & { signedAmountMinor: bigint; currency: string; }, "money">` |

## `packages/core/src/entry/repository.interface.ts`

[Source](../../packages/core/src/entry/repository.interface.ts). Entry paths: `@borecount/core`, `@borecount/core/entry`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `EntryRepository` — interface | createMany `(tenantId: string, entries: CreateEntryInput[])` → `Promise<EntryEntity[]>` |

## `packages/core/src/entry/validators.ts`

[Source](../../packages/core/src/entry/validators.ts). Entry paths: `@borecount/core`, `@borecount/core/entry`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `validateSignedEntryAmount` — function | `(signedAmountMinor: bigint)` → `void` |

## `packages/core/src/errors/account-errors.ts`

[Source](../../packages/core/src/errors/account-errors.ts). Entry paths: `@borecount/core/errors`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `InvalidAccountSideError` — class | constructor `()` |
| `InvalidOverdraftPolicyError` — class | constructor `()` |

## `packages/core/src/errors/application-errors.ts`

[Source](../../packages/core/src/errors/application-errors.ts). Entry paths: `@borecount/core/errors`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `LedgerNotFoundError` — class | `ledgerId: string`<br>constructor `(ledgerId: string)` |
| `AssetNotFoundError` — class | constructor `(assetId: string)` |
| `CreditGrantNotFoundError` — class | constructor `(_grantId: string)` |
| `CreditGrantConflictError` — class | constructor `(message: string)` |
| `AdjustmentConflictError` — class | constructor `(message = 'Adjustment reference payload mismatch')` |
| `AccountNotFoundError` — class | `accountId: string`<br>constructor `(accountId: string)` |
| `TransactionNotFoundError` — class | `transactionId: string`<br>constructor `(transactionId: string)` |
| `ReconRunNotFoundError` — class | `runId: string`<br>constructor `(runId: string)` |
| `ReconUploadNotFoundError` — class | constructor `(_uploadId: string)` |
| `HoldNotFoundError` — class | `holdId: string`<br>constructor `(holdId: string)` |
| `InvalidHoldStateTransitionError` — class | constructor `(from: string, to: string)` |
| `InvariantViolationError` — class | constructor `(message: string, options?: ErrorOptions)` |
| `AssetCodeConflictError` — class | `code: "ASSET_CODE_CONFLICT"`<br>`httpStatus: 409`<br>constructor `(code: string)` |
| `BulkTransactionErrorCategory` — type | `'VALIDATION' \| 'CONFLICT' \| 'PERSISTENCE'` |
| `HoldLifecycleMismatchError` — class | `code: "HOLD_LIFECYCLE_MISMATCH"`<br>`httpStatus: 409`<br>constructor `(options?: ErrorOptions)` |
| `InsufficientReservedCapacityError` — class | `code: "INSUFFICIENT_RESERVED_CAPACITY"`<br>`httpStatus: 409`<br>constructor `(options?: ErrorOptions)` |
| `BulkTransactionError` — class | `details: { item_index: number; reference: string; category: BulkTransactionErrorCategory; }`<br>constructor `(input: { itemIndex: number; reference: string; category: BulkTransactionErrorCategory; message: string; httpStatus?: number; cause?: unknown; })` |
| `OverdraftPolicyViolationError` — class | `accountId: string`<br>`attemptedBalanceMinor: bigint`<br>constructor `(accountId: string, attemptedBalanceMinor: bigint)` |
| `RepositoryError` — class | constructor `(message = 'Persistence operation failed', options?: ErrorOptions)` |
| `UnauthorizedError` — class | constructor `(message = 'Unauthorized')` |
| `ForbiddenError` — class | constructor `(message = 'Forbidden')` |

## `packages/core/src/errors/domain-error.ts`

[Source](../../packages/core/src/errors/domain-error.ts). Entry paths: `@borecount/core/errors`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DomainError` — class | `code: string`<br>`httpStatus: number`<br>`details?: UnknownRecord` |
| `isDomainError` — function | `(error: unknown)` → `boolean` |

## `packages/core/src/errors/rate-limit-exceeded-error.ts`

[Source](../../packages/core/src/errors/rate-limit-exceeded-error.ts). Entry paths: `@borecount/core/errors`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `RateLimitExceededError` — class | `retryAfterSeconds: number`<br>constructor `(retryAfterSeconds: number)` |
| `isRateLimitExceededError` — function | `(error: unknown)` → `boolean` |

## `packages/core/src/errors/transaction-errors.ts`

[Source](../../packages/core/src/errors/transaction-errors.ts). Entry paths: `@borecount/core/errors`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `NotEnoughEntriesError` — class | constructor `()` |
| `UnbalancedTransactionError` — class | constructor `()` |
| `InvalidAmountError` — class | constructor `(message: string)` |
| `CurrencyMismatchError` — class | constructor `()` |
| `AssetMismatchError` — class | constructor `()` |
| `MissingReferenceError` — class | constructor `()` |
| `InvalidTransactionRelationError` — class | constructor `()` |
| `CrossLedgerAccountError` — class | constructor `()` |

## `packages/core/src/errors/value-errors.ts`

[Source](../../packages/core/src/errors/value-errors.ts). Entry paths: `@borecount/core/errors`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `InvalidIdError` — class | constructor `(name: string)` |
| `EmptyCurrencyError` — class | constructor `()` |
| `InvalidCreditGrantError` — class | constructor `(message: string)` |

## `packages/core/src/ledger/entity.ts`

[Source](../../packages/core/src/ledger/entity.ts). Entry paths: `@borecount/core`, `@borecount/core/ledger`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `LedgerEntity` — class | `id: string`<br>`tenantId: string`<br>`name: string`<br>`createdAt: Date`<br>`updatedAt: Date`<br>constructor `(input: { id: string; tenantId: string; name: string; createdAt: Date; updatedAt: Date; })` |

## `packages/core/src/ledger/input.interface.ts`

[Source](../../packages/core/src/ledger/input.interface.ts). Entry paths: `@borecount/core`, `@borecount/core/application`, `@borecount/core/ledger`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `CreateLedgerInput` — interface | `tenantId: string`; `name: string` |

## `packages/core/src/ledger/list-filter.ts`

[Source](../../packages/core/src/ledger/list-filter.ts). Entry paths: `@borecount/core`, `@borecount/core/application`, `@borecount/core/ledger`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `ledgerListFilter` — constant/schema | `ListFilter<LedgerEntity, "tenantId" \| "updatedAt">` |

## `packages/core/src/reconciliation/index.ts`

[Source](../../packages/core/src/reconciliation/index.ts). Entry paths: `@borecount/core`, `@borecount/core/application`, `@borecount/core/reconciliation`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `ReconStrategy` — type | `'one_to_one'` |
| `ReconRunStatus` — type | `'pending' \| 'running' \| 'completed' \| 'failed'` |
| `ReconResultStatus` — type | `\| 'matched' \| 'unmatched_external' \| 'unmatched_internal' \| 'mismatched' \| 'conflict'` |
| `ReconMatchField` — type | `'amount' \| 'currency' \| 'date' \| 'reference' \| 'description'` |
| `ReconMatchOperator` — type | `'equals' \| 'contains'` |
| `ReconRecord` — interface | `id: string`; `tenantId: string`; `uploadId: string`; `externalId: string`; `source: string`; `amountMinor: bigint`; `currency: string`; `reference: string`; `description: string \| null`; `occurredAt: Date`; `raw: UnknownRecord \| null` |
| `ReconMatchCriterion` — interface | `field: ReconMatchField`; `operator: ReconMatchOperator`; `amountToleranceMinor?: bigint`; `dateToleranceSeconds?: number` |
| `ReconRule` — interface | `id: string`; `tenantId: string`; `name: string`; `description: string \| null`; `criteria: ReconMatchCriterion[]`; `createdAt: Date` |
| `reconRuleListFilter` — constant/schema | `ListFilter<ReconRule, "tenantId" \| "criteria">` |
| `ReconMatchCandidate` — interface | `transactionId: string`; `reasons: string[]` |
| `ReconMatchDecision` — interface | `externalRecordId?: string`; `externalId?: string`; `transactionId?: string`; `status: ReconResultStatus`; `reason: string`; `candidateTransactionIds: string[]` |
| `reconcileOneToOne` — function | `(input: { externalRecords: ReconRecord[]; transactions: TransactionEntity[]; rules: ReconRule[]; })` → `ReconMatchDecision[]` |

## `packages/core/src/tenant/entity.ts`

[Source](../../packages/core/src/tenant/entity.ts). Entry paths: `@borecount/core`, `@borecount/core/tenant`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `TenantEntity` — class | `id: string`<br>`name: string`<br>`createdAt: Date`<br>constructor `(input: { id: string; name: string; createdAt: Date })` |

## `packages/core/src/tenant/input.interface.ts`

[Source](../../packages/core/src/tenant/input.interface.ts). Entry paths: `@borecount/core`, `@borecount/core/application`, `@borecount/core/tenant`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `ProvisionTenantInput` — interface | `tenantId: string`; `tenantName: string`; `keyName: string`; `role: ApiKeyRole`; `rawApiKey: string` |
| `BootstrapInitialAdminInput` — type | `Omit<ProvisionTenantInput, 'tenantId' \| 'role'>` |

## `packages/core/src/tenant/provisioning.ts`

[Source](../../packages/core/src/tenant/provisioning.ts). Entry paths: `@borecount/core`, `@borecount/core/application`, `@borecount/core/tenant`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `ProvisionTenantResult` — interface | `created: boolean`; `tenantId: string`; `key: ApiKeyEntity` |
| `TenantProvisioningService` — class | constructor `(private readonly transaction: TenantProvisioningTransaction, private readonly clock: Clock = new SystemClock())`<br>provisionTenant `(input: ProvisionTenantInput)` → `Promise<ProvisionTenantResult>`<br>bootstrapInitialAdmin `(input: BootstrapInitialAdminInput)` → `Promise<ProvisionTenantResult \| null>` |

## `packages/core/src/tenant/repository.interface.ts`

[Source](../../packages/core/src/tenant/repository.interface.ts). Entry paths: `@borecount/core`, `@borecount/core/application`, `@borecount/core/tenant`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `TenantProvisioningStore` — interface | findTenantName `()` → `Promise<string \| null>`; insertTenant `(name: string)` → `Promise<void>`; findCredential `(keyHash: string)` → `Promise<ApiKeyEntity \| null>`; insertCredential `(input: CreateApiKeyInput)` → `Promise<ApiKeyEntity>` |
| `TenantProvisioningTransaction` — interface | run `(tenantId: string, work: (store: TenantProvisioningStore) => Promise<T>)` → `Promise<T>`; runBootstrap `(tenantId: string, work: (store: TenantProvisioningStore) => Promise<T>)` → `Promise<T \| null>` |

## `packages/core/src/transaction/entity.ts`

[Source](../../packages/core/src/transaction/entity.ts). Entry paths: `@borecount/core`, `@borecount/core/transaction`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `TransactionEntity` — class | `id: TransactionId`<br>`tenantId: string \| null`<br>`ledgerId: LedgerId`<br>`reference: string`<br>`currency: string`<br>`assetId: string \| null`<br>`description: string \| null`<br>`relatedTransactionId: string \| null`<br>`relationType: 'REVERSAL' \| 'CORRECTION' \| null`<br>`createdAt: Date \| null`<br>`effectiveAt: Date \| null`<br>`metadata: TransactionMetadata \| undefined`<br>`entries: EntryEntity[]`<br>constructor `(input: { id: TransactionId; tenantId?: string \| null; ledgerId: LedgerId; reference: string; currency: string; assetId?: string \| null; description?: string \| null; relatedTransactionId?: string \| null; relationType?: 'REVERSAL' \| 'CORRECTION' \| null; createdAt?: Date \| null; effectiveAt?: Date \| null; metadata?: TransactionMetadata; entries: EntryEntity[]; })` |

## `packages/core/src/transaction/list-filter.ts`

[Source](../../packages/core/src/transaction/list-filter.ts). Entry paths: `@borecount/core`, `@borecount/core/application`, `@borecount/core/transaction`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `transactionListFilter` — constant/schema | `ListFilter<PersistedFilterModel<TransactionEntity, "createdAt" \| "effectiveAt">, "entries" \| "tenantId" \| "metadata">` |

## `packages/core/src/transaction/metadata.ts`

[Source](../../packages/core/src/transaction/metadata.ts). Entry paths: `@borecount/core`, `@borecount/core/transaction`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `TransactionMetadata` — type | `JsonObject` |

## `packages/core/src/transaction/repository.interface.ts`

[Source](../../packages/core/src/transaction/repository.interface.ts). Entry paths: `@borecount/core`, `@borecount/core/transaction`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `TransactionAccountSnapshot` — interface | `id: AccountId`; `ledgerId: LedgerId`; `currency: string`; `assetId?: string \| null` |
| `TransactionRepository` — interface | findAccounts `(tenantId: string, accountIds: AccountId[])` → `Promise<TransactionAccountSnapshot[]>` |

## `packages/core/src/transaction/use-cases/create-transaction.command.ts`

[Source](../../packages/core/src/transaction/use-cases/create-transaction.command.ts). Entry paths: `@borecount/core`, `@borecount/core/transaction`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `CreateTransactionInput, CreateTransactionCommand` — interface | `tenantId: string`; `id: string`; `ledgerId: string`; `reference: string`; `currency: string`; `assetId?: string \| null`; `description?: string \| null`; `effectiveAt?: Date \| null`; `metadata?: TransactionMetadata`; `entries: TransactionEntryInput[]` |

## `packages/core/src/transaction/use-cases/create-transaction.result.ts`

[Source](../../packages/core/src/transaction/use-cases/create-transaction.result.ts). Entry paths: `@borecount/core`, `@borecount/core/transaction`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `CreateTransactionResult` — interface | `id: string`; `ledgerId: string`; `currency: string`; `entryCount: number` |

## `packages/core/src/transaction/use-cases/create-transaction.use-case.ts`

[Source](../../packages/core/src/transaction/use-cases/create-transaction.use-case.ts). Entry paths: `@borecount/core`, `@borecount/core/transaction`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `CreateTransactionUseCase` — class | constructor `(repository: TransactionRepository)`<br>execute `(command: CreateTransactionCommand)` → `Promise<CreateTransactionResult>` |

## `packages/core/src/transaction/validators.ts`

[Source](../../packages/core/src/transaction/validators.ts). Entry paths: `@borecount/core`, `@borecount/core/transaction`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `validateReference` — function | `(reference: string)` → `void` |
| `validateEntryCurrencies` — function | `(entries: readonly EntryCurrencyLine[], transactionCurrency: string)` → `void` |
| `validateEntryAmounts` — function | `(entries: readonly EntryAmountLine[])` → `void` |
| `validateDoubleEntry` — function | `(entries: readonly EntryAmountLine[])` → `void` |

## `packages/core/src/utils/assert-non-empty.ts`

[Source](../../packages/core/src/utils/assert-non-empty.ts). Entry paths: `@borecount/core`, `@borecount/core/utils`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `assertNonEmpty` — function | `(value: string, message: string)` → `void` |

## `packages/express-routes/src/index.ts`

[Source](../../packages/express-routes/src/index.ts). Entry paths: `@borecount/express-routes`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `LedgerAdapterOptions` — type | `HttpLedgerAdapterOptions<RequestWithContext> & { /** Installed before ledger routes. Use false when the host already installs a parser. */ jsonParser?: RequestHandler \| false; }` |
| `registerLedgerAdapter` — function | `(app: Application, services: ApplicationServices, options?: LedgerAdapterOptions)` → `void` |

## `packages/express-routes/src/types.ts`

[Source](../../packages/express-routes/src/types.ts). Entry paths: `@borecount/express-routes`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `RequestContext` — type | `{ tenantId: string; apiKeyId: string; apiKeyRole: ApiKeyRole; }` |
| `RequestWithContext` — type | `Request & Partial<RequestContext>` |

## `packages/fastify-routes/src/index.ts`

[Source](../../packages/fastify-routes/src/index.ts). Entry paths: `@borecount/fastify-routes`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `LedgerAdapterOptions` — type | `HttpLedgerAdapterOptions<FastifyRequest>` |
| `registerLedgerAdapter` — function | `(server: FastifyInstance, services: ApplicationServices, options?: LedgerAdapterOptions)` → `void` |

## `packages/http/src/contracts/accounts.ts`

[Source](../../packages/http/src/contracts/accounts.ts). Entry paths: `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `createAccountBodySchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `accountResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `accountByIdParamsSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id"]; readonly properties: { readonly id: { readonly type: "string"; readonly format: "uuid"; }; }; }` |
| `accountsPageResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `balanceAsOfQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["at"]; readonly properties: { readonly at: { readonly type: "string"; readonly format: "date-time"; }; }; }` |
| `balanceAsOfResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `balanceHistoryQuerySchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `balanceSnapshotResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `balanceHistoryResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `listAccountsQuerySchemaExtra` — constant/schema | `{ readonly properties: { readonly where: UnknownRecord; readonly ledger_id: { readonly type: "string"; readonly format: "uuid"; }; }; }` |
| `listAccountsQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { readonly properties: { readonly where: UnknownRecord; readonly ledger_id: { readonly type: "string"; readonly format: "uuid"; }; }; }` |
| `CreateAccountRequest` — type | `InferSchema<typeof createAccountBodySchema>` |
| `AccountResponse` — type | `InferSchema<typeof accountResponseSchema>` |
| `AccountByIdParams` — type | `InferSchema<typeof accountByIdParamsSchema>` |
| `ListAccountsQuery` — type | `InferSchema<typeof listAccountsQuerySchema>` |
| `AccountsPageResponse` — type | `InferSchema<typeof accountsPageResponseSchema>` |
| `BalanceAsOfQuery` — type | `InferSchema<typeof balanceAsOfQuerySchema>` |
| `BalanceAsOfResponse` — type | `InferSchema<typeof balanceAsOfResponseSchema>` |
| `BalanceHistoryQuery` — type | `InferSchema<typeof balanceHistoryQuerySchema>` |
| `BalanceSnapshotResponse` — type | `InferSchema<typeof balanceSnapshotResponseSchema>` |
| `BalanceHistoryResponse` — type | `InferSchema<typeof balanceHistoryResponseSchema>` |

## `packages/http/src/contracts/adjustments.ts`

[Source](../../packages/http/src/contracts/adjustments.ts). Entry paths: `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `createAdjustmentBodySchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `adjustmentResponseSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["transaction_id", "created"]; readonly properties: { readonly transaction_id: { readonly type: "string"; readonly format: "uuid"; }; readonly created: { readonly type: "boolean"; }; }; }` |
| `CreateAdjustmentRequest` — type | `InferSchema<typeof createAdjustmentBodySchema>` |
| `AdjustmentResponse` — type | `InferSchema<typeof adjustmentResponseSchema>` |

## `packages/http/src/contracts/assets.ts`

[Source](../../packages/http/src/contracts/assets.ts). Entry paths: `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `createAssetBodySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["code", "scale"]; readonly properties: { readonly code: { readonly type: "string"; }; readonly scale: { readonly type: "integer"; readonly minimum: number; readonly maximum: number; }; }; }` |
| `assetByIdParamsSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id"]; readonly properties: { readonly id: { readonly type: "string"; readonly format: "uuid"; }; }; }` |
| `listAssetsQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { properties: { where: UnknownRecord; }; }` |
| `assetResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `assetsListResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `CreateAssetRequest` — type | `InferSchema<typeof createAssetBodySchema>` |
| `AssetByIdParams` — type | `InferSchema<typeof assetByIdParamsSchema>` |
| `AssetResponse` — type | `InferSchema<typeof assetResponseSchema>` |
| `ListAssetsQuery` — type | `InferSchema<typeof listAssetsQuerySchema>` |
| `parseAssetListQuery` — function | `(url: string)` → `Omit<PaginationQuery<ListFilter<Asset, "tenantId">>, "tenantId"> \| null` |

## `packages/http/src/contracts/auth-admin.ts`

[Source](../../packages/http/src/contracts/auth-admin.ts). Entry paths: `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `MIN_JWT_ACCESS_TTL_SECONDS` — constant/schema | `300` |
| `MAX_JWT_ACCESS_TTL_SECONDS` — constant/schema | `900` |
| `DEFAULT_JWT_ACCESS_TTL_SECONDS` — constant/schema | `900` |
| `AuthTokenRequestHeaders` — type | `{ 'x-api-key': string; }` |
| `authTokenResponseSchema` — constant/schema | `{ readonly type: "object"; readonly required: readonly ["access_token", "token_type", "expires_in"]; readonly properties: { readonly access_token: { readonly type: "string"; }; readonly token_type: { readonly type: "string"; readonly const: "Bearer"; }; readonly expires_in: { readonly type: "integer"; readonly minimum: 300; readonly maximum: 900; readonly default: 900; }; }; }` |
| `apiKeyContractSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `listApiKeysResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `listApiKeysQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { properties: { where: UnknownRecord; }; }` |
| `createApiKeyBodySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["name", "role"]; readonly properties: { readonly name: { readonly type: "string"; readonly pattern: "^(?=.*\\S).+$"; }; readonly role: { readonly type: "string"; readonly enum: readonly ("ADMIN" \| "SERVICE")[]; }; }; }` |
| `createApiKeyResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `revokeApiKeyParamsSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id"]; readonly properties: { readonly id: { readonly type: "string"; readonly format: "uuid"; }; }; }` |
| `AuthTokenResponse` — type | `InferSchema<typeof authTokenResponseSchema>` |
| `ApiKeyContract` — type | `InferSchema<typeof apiKeyContractSchema>` |
| `ListApiKeysResponse` — type | `InferSchema<typeof listApiKeysResponseSchema>` |
| `CreateApiKeyRequest` — type | `InferSchema<typeof createApiKeyBodySchema>` |
| `CreateApiKeyResponse` — type | `InferSchema<typeof createApiKeyResponseSchema>` |
| `RevokeApiKeyParams` — type | `InferSchema<typeof revokeApiKeyParamsSchema>` |

## `packages/http/src/contracts/common.ts`

[Source](../../packages/http/src/contracts/common.ts). Entry paths: `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `NON_EMPTY_TRIMMED_PATTERN` — constant/schema | `"^(?=.*\\S).+$"` |
| `NonEmptyTrimmedStringSchema` — constant/schema | `{ readonly type: "string"; readonly pattern: "^(?=.*\\S).+$"; }` |

## `packages/http/src/contracts/credit-grants.ts`

[Source](../../packages/http/src/contracts/credit-grants.ts). Entry paths: `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `createCreditGrantBodySchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditGrantResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditGrantIdParamsSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id"]; readonly properties: { readonly id: { readonly type: "string"; readonly format: "uuid"; }; }; }` |
| `reverseCreditGrantBodySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["reference"]; readonly properties: { readonly reference: { readonly type: "string"; readonly pattern: "^(?=.*\\S).+$"; }; }; }` |
| `refundCreditGrantBodySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["reference", "amount_minor"]; readonly properties: { readonly reference: { readonly type: "string"; readonly pattern: "^(?=.*\\S).+$"; }; readonly amount_minor: { readonly type: "string"; readonly pattern: "^[1-9][0-9]*$"; }; }; }` |
| `refundCreditGrantResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditGrantLotResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditBalanceResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditGrantLineageItemSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditGrantLineageResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditGrantsPageResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditGrantLotsPageResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `listCreditGrantsQuerySchemaExtra` — constant/schema | `{ readonly properties: { readonly where: UnknownRecord; readonly account_id: { readonly type: "string"; readonly format: "uuid"; }; readonly reference: { readonly type: "string"; readonly pattern: "^(?=.*\\S).+$"; }; readonly external_reference: { readonly type: "string"; readonly pattern: "^(?=.*\\S).+$"; }; }; }` |
| `listCreditGrantsQuerySchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `listCreditLineageQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { properties: { where: UnknownRecord; }; }` |
| `listCreditLotsQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { properties: { where: UnknownRecord; }; }` |
| `processCreditGrantExpirationsBodySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["as_of", "limit"]; readonly properties: { readonly as_of: { readonly type: "string"; readonly format: "date-time"; }; readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 100; }; }; }` |
| `creditGrantExpirationResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `CreateCreditGrantRequest` — type | `InferSchema<typeof createCreditGrantBodySchema>` |
| `ReverseCreditGrantRequest` — type | `InferSchema<typeof reverseCreditGrantBodySchema>` |
| `RefundCreditGrantRequest` — type | `InferSchema<typeof refundCreditGrantBodySchema>` |
| `RefundCreditGrantResponse` — type | `InferSchema<typeof refundCreditGrantResponseSchema>` |
| `CreditGrantResponse` — type | `InferSchema<typeof creditGrantResponseSchema>` |
| `CreditBalanceResponse` — type | `InferSchema<typeof creditBalanceResponseSchema>` |
| `CreditGrantIdParams` — type | `InferSchema<typeof creditGrantIdParamsSchema>` |
| `CreditGrantLineageResponse` — type | `InferSchema<typeof creditGrantLineageResponseSchema>` |
| `CreditGrantsPageResponse` — type | `InferSchema<typeof creditGrantsPageResponseSchema>` |
| `CreditGrantLotsPageResponse` — type | `InferSchema<typeof creditGrantLotsPageResponseSchema>` |
| `ListCreditGrantsQuery` — type | `InferSchema<typeof listCreditGrantsQuerySchema>` |
| `ProcessCreditGrantExpirationsRequest` — type | `InferSchema< typeof processCreditGrantExpirationsBodySchema >` |
| `CreditGrantExpirationResponse` — type | `InferSchema<typeof creditGrantExpirationResponseSchema>` |

## `packages/http/src/contracts/entries.ts`

[Source](../../packages/http/src/contracts/entries.ts). Entry paths: `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `entryResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `entriesPageResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `listEntriesQuerySchema` — constant/schema | `{ readonly properties: { readonly where: UnknownRecord; readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; readonly type: "object"; readonly additionalProperties: false; }` |
| `ListEntriesQuery` — type | `InferSchema<typeof listEntriesQuerySchema>` |
| `EntryResponse` — type | `InferSchema<typeof entryResponseSchema>` |
| `EntriesPageResponse` — type | `InferSchema<typeof entriesPageResponseSchema>` |

## `packages/http/src/contracts/holds.ts`

[Source](../../packages/http/src/contracts/holds.ts). Entry paths: `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `holdSummaryResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `holdEntryResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `holdCaptureResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `holdCreditAllocationResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `holdsPageResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `holdEntriesPageResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `holdCapturesPageResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `holdCreditAllocationsPageResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `listHoldsQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { properties: { where: UnknownRecord; }; }` |
| `listHoldEntriesQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { properties: { where: UnknownRecord; }; }` |
| `listHoldCapturesQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { properties: { where: UnknownRecord; }; }` |
| `listHoldCreditAllocationsQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { properties: { where: UnknownRecord; }; }` |
| `holdIdParamsSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id"]; readonly properties: { readonly id: { readonly type: "string"; readonly format: "uuid"; }; }; }` |
| `holdEntryRequestSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["account_id", "signed_amount_minor", "currency"]; readonly properties: { readonly account_id: { readonly type: "string"; readonly format: "uuid"; }; readonly signed_amount_minor: { readonly type: "string"; readonly pattern: "^-?[1-9][0-9]*$"; }; readonly currency: { readonly type: "string"; readonly pattern: "^(?=.*\\S).+$"; }; }; }` |
| `createHoldRequestSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `commitHoldRequestSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["reference"]; readonly properties: { readonly reference: { readonly type: "string"; readonly pattern: "^(?=.*\\S).+$"; }; readonly amount_minor: { readonly type: "string"; readonly pattern: "^[1-9][0-9]*$"; }; }; }` |
| `createHoldResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `commitHoldResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `voidHoldResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `HoldEntryRequest` — type | `InferSchema<typeof holdEntryRequestSchema>` |
| `HoldSummaryResponse` — type | `InferSchema<typeof holdSummaryResponseSchema>` |
| `HoldEntryResponse` — type | `InferSchema<typeof holdEntryResponseSchema>` |
| `HoldCaptureResponse` — type | `InferSchema<typeof holdCaptureResponseSchema>` |
| `HoldCreditAllocationResponse` — type | `InferSchema<typeof holdCreditAllocationResponseSchema>` |
| `HoldsPageResponse` — type | `InferSchema<typeof holdsPageResponseSchema>` |
| `HoldEntriesPageResponse` — type | `InferSchema<typeof holdEntriesPageResponseSchema>` |
| `HoldCapturesPageResponse` — type | `InferSchema<typeof holdCapturesPageResponseSchema>` |
| `HoldCreditAllocationsPageResponse` — type | `InferSchema< typeof holdCreditAllocationsPageResponseSchema >` |
| `ListHoldsQuery` — type | `InferSchema<typeof listHoldsQuerySchema>` |
| `ListHoldEntriesQuery` — type | `InferSchema<typeof listHoldEntriesQuerySchema>` |
| `ListHoldCapturesQuery` — type | `InferSchema<typeof listHoldCapturesQuerySchema>` |
| `ListHoldCreditAllocationsQuery` — type | `InferSchema< typeof listHoldCreditAllocationsQuerySchema >` |
| `HoldIdParams` — type | `InferSchema<typeof holdIdParamsSchema>` |
| `CreateHoldRequest` — type | `InferSchema<typeof createHoldRequestSchema>` |
| `CreateHoldResponse` — type | `InferSchema<typeof createHoldResponseSchema>` |
| `CommitHoldRequest` — type | `InferSchema<typeof commitHoldRequestSchema>` |
| `CommitHoldResponse` — type | `InferSchema<typeof commitHoldResponseSchema>` |
| `VoidHoldResponse` — type | `InferSchema<typeof voidHoldResponseSchema>` |

## `packages/http/src/contracts/ledgers.ts`

[Source](../../packages/http/src/contracts/ledgers.ts). Entry paths: `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `createLedgerBodySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["name"]; readonly properties: { readonly name: { readonly type: "string"; readonly pattern: "^(?=.*\\S).+$"; }; }; }` |
| `listLedgersQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { properties: { where: UnknownRecord; }; }` |
| `ledgerByIdParamsSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id"]; readonly properties: { readonly id: { readonly type: "string"; readonly format: "uuid"; }; }; }` |
| `trialBalanceParamsSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["ledger_id"]; readonly properties: { readonly ledger_id: { readonly type: "string"; readonly format: "uuid"; }; }; }` |
| `ledgerResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `ledgersListResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `trialBalanceAccountResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `trialBalanceResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `CreateLedgerRequest` — type | `InferSchema<typeof createLedgerBodySchema>` |
| `LedgerResponse` — type | `InferSchema<typeof ledgerResponseSchema>` |
| `LedgerByIdParams` — type | `InferSchema<typeof ledgerByIdParamsSchema>` |
| `TrialBalanceParams` — type | `InferSchema<typeof trialBalanceParamsSchema>` |
| `TrialBalanceAccountResponse` — type | `InferSchema<typeof trialBalanceAccountResponseSchema>` |
| `TrialBalanceResponse` — type | `InferSchema<typeof trialBalanceResponseSchema>` |
| `LedgersListResponse` — type | `InferSchema<typeof ledgersListResponseSchema>` |

## `packages/http/src/contracts/pagination.ts`

[Source](../../packages/http/src/contracts/pagination.ts). Entry paths: `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DEFAULT_PAGE_LIMIT` — constant/schema | `50` |
| `paginationQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; }` |
| `PaginationQuery` — type | `InferSchema<typeof paginationQuerySchema>` |
| `mergePaginationQuerySchema` — function | `(extra: Extra)` → `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { ...; }; }; } & Extra` |
| `createPaginatedResponseSchema` — function | `(itemSchema: ItemSchema)` → `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["data", "next_cursor"]; readonly properties: { readonly data: { readonly type: "array"; readonly items: ItemSchema; }; readonly next_cursor: { ...; }; }; }` |
| `PaginatedResponse` — type | `{ data: Item[]; next_cursor: string \| null; }` |

## `packages/http/src/contracts/reconciliation.ts`

[Source](../../packages/http/src/contracts/reconciliation.ts). Entry paths: `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `reconCriterionRequestSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `listReconRulesQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { properties: { where: UnknownRecord; }; }` |
| `listReconUploadsQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { properties: { where: UnknownRecord; }; }` |
| `listReconRunsQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { properties: { where: UnknownRecord; }; }` |
| `reconRecordsListQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; }` |
| `createReconRuleRequestSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconRecordRequestSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `ingestReconRecordsRequestSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `runReconRequestSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconciliationRunByIdParamsSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id"]; readonly properties: { readonly id: { readonly type: "string"; readonly format: "uuid"; }; }; }` |
| `reconciliationUploadByIdParamsSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id"]; readonly properties: { readonly id: { readonly type: "string"; readonly format: "uuid"; }; }; }` |
| `reconRuleResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconRulesListResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconUploadResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconUploadsListResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconRecordResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconRecordsListResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconResultResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconRunSummaryResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconRunResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconRunsListResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconResultsListQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { properties: { where: UnknownRecord; }; }` |
| `reconResultsListResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `ReconCriterionRequest` — type | `InferSchema<typeof reconCriterionRequestSchema>` |
| `CreateReconRuleRequest` — type | `InferSchema<typeof createReconRuleRequestSchema>` |
| `ReconRuleResponse` — type | `InferSchema<typeof reconRuleResponseSchema>` |
| `ReconRulesListResponse` — type | `InferSchema<typeof reconRulesListResponseSchema>` |
| `ReconRecordRequest` — type | `InferSchema<typeof reconRecordRequestSchema>` |
| `IngestReconRecordsRequest` — type | `InferSchema<typeof ingestReconRecordsRequestSchema>` |
| `ReconUploadResponse` — type | `InferSchema<typeof reconUploadResponseSchema>` |
| `ReconRecordResponse` — type | `InferSchema<typeof reconRecordResponseSchema>` |
| `RunReconRequest` — type | `InferSchema<typeof runReconRequestSchema>` |
| `ReconResultResponse` — type | `InferSchema<typeof reconResultResponseSchema>` |
| `ReconRunResponse` — type | `InferSchema<typeof reconRunResponseSchema>` |
| `ReconRunSummaryResponse` — type | `InferSchema<typeof reconRunSummaryResponseSchema>` |
| `ReconUploadsListResponse` — type | `InferSchema<typeof reconUploadsListResponseSchema>` |
| `ReconRecordsListResponse` — type | `InferSchema<typeof reconRecordsListResponseSchema>` |
| `ReconRunsListResponse` — type | `InferSchema<typeof reconRunsListResponseSchema>` |
| `ReconRunByIdParams` — type | `InferSchema<typeof reconciliationRunByIdParamsSchema>` |
| `ReconUploadByIdParams` — type | `InferSchema<typeof reconciliationUploadByIdParamsSchema>` |

## `packages/http/src/contracts/statements.ts`

[Source](../../packages/http/src/contracts/statements.ts). Entry paths: `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `statementQuerySchemaExtra` — constant/schema | `{ readonly required: readonly ["from", "as_of"]; readonly properties: { readonly from: { readonly type: "string"; readonly format: "date-time"; readonly description: "Inclusive opening boundary. Returned movements begin strictly after this instant."; }; readonly as_of: { readonly type: "string"; readonly format: "date-time"; readonly description: "Inclusive closing boundary. Must be greater than or equal to from."; }; }; }` |
| `statementQuerySchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditLotStatementQuerySchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `accountStatementResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditLotStatementResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `StatementQuery` — type | `InferSchema<typeof statementQuerySchema>` |
| `CreditLotStatementQuery` — type | `InferSchema<typeof creditLotStatementQuerySchema>` |
| `AccountStatementResponse` — type | `InferSchema<typeof accountStatementResponseSchema>` |
| `CreditLotStatementResponse` — type | `InferSchema<typeof creditLotStatementResponseSchema>` |

## `packages/http/src/contracts/transactions.ts`

[Source](../../packages/http/src/contracts/transactions.ts). Entry paths: `@borecount/http`, `@borecount/http/contracts`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `transactionMetadataSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: true; }` |
| `transactionEntryRequestSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["account_id", "signed_amount_minor", "currency"]; readonly properties: { readonly account_id: { readonly type: "string"; readonly format: "uuid"; }; readonly signed_amount_minor: { readonly type: "string"; readonly pattern: "^-?[1-9][0-9]*$"; }; readonly currency: { readonly type: "string"; readonly pattern: "^(?=.*\\S).+$"; }; }; }` |
| `createTransactionRequestSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `bulkCreateTransactionRequestSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `createTransactionResponseSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["transaction_id", "created"]; readonly properties: { readonly transaction_id: { readonly type: "string"; readonly format: "uuid"; }; readonly created: { readonly type: "boolean"; }; }; }` |
| `bulkCreateTransactionResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `transactionResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reverseTransactionRequestSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["reference"]; readonly properties: { readonly reference: { readonly type: "string"; readonly pattern: "^(?=.*\\S).+$"; }; readonly description: { readonly type: "string"; readonly pattern: "^(?=.*\\S).+$"; }; }; }` |
| `correctTransactionRequestSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reverseTransactionResponseSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["transaction_id", "created"]; readonly properties: { readonly transaction_id: { readonly type: "string"; readonly format: "uuid"; }; readonly created: { readonly type: "boolean"; }; }; }` |
| `correctTransactionResponseSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["reversal_transaction_id", "corrected_transaction_id", "created"]; readonly properties: { readonly reversal_transaction_id: { readonly type: "string"; readonly format: "uuid"; }; readonly corrected_transaction_id: { readonly type: "string"; readonly format: "uuid"; }; readonly created: { readonly type: "boolean"; }; }; }` |
| `transactionByIdParamsSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id"]; readonly properties: { readonly id: { readonly type: "string"; readonly format: "uuid"; }; }; }` |
| `listTransactionsQuerySchemaExtra` — constant/schema | `{ readonly properties: { readonly where: UnknownRecord; readonly ledger_id: { readonly type: "string"; readonly format: "uuid"; }; }; }` |
| `listTransactionsQuerySchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly properties: { readonly limit: { readonly type: "integer"; readonly minimum: 1; readonly maximum: 200; readonly default: 50; }; readonly cursor: { readonly type: "string"; readonly minLength: 1; }; }; } & { readonly properties: { readonly where: UnknownRecord; readonly ledger_id: { readonly type: "string"; readonly format: "uuid"; }; }; }` |
| `transactionsPageResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `TransactionEntryRequest` — type | `InferSchema<typeof transactionEntryRequestSchema>` |
| `CreateTransactionRequest` — type | `InferSchema<typeof createTransactionRequestSchema>` |
| `CreateTransactionResponse` — type | `InferSchema<typeof createTransactionResponseSchema>` |
| `BulkCreateTransactionRequest` — type | `InferSchema<typeof bulkCreateTransactionRequestSchema>` |
| `BulkCreateTransactionResponse` — type | `InferSchema<typeof bulkCreateTransactionResponseSchema>` |
| `TransactionResponse` — type | `InferSchema<typeof transactionResponseSchema>` |
| `ReverseTransactionRequest` — type | `InferSchema<typeof reverseTransactionRequestSchema>` |
| `ReverseTransactionResponse` — type | `InferSchema<typeof reverseTransactionResponseSchema>` |
| `CorrectTransactionRequest` — type | `InferSchema<typeof correctTransactionRequestSchema>` |
| `CorrectTransactionResponse` — type | `InferSchema<typeof correctTransactionResponseSchema>` |
| `ListTransactionsQuery` — type | `InferSchema<typeof listTransactionsQuerySchema>` |
| `TransactionByIdParams` — type | `InferSchema<typeof transactionByIdParamsSchema>` |
| `TransactionsPage` — type | `InferSchema<typeof transactionsPageResponseSchema>` |

## `packages/http/src/errors.ts`

[Source](../../packages/http/src/errors.ts). Entry paths: `@borecount/http`, `@borecount/http/errors`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `ErrorResponse` — type | `{ error: string; message: string; details?: UnknownRecord; }` |
| `HttpErrorPayload` — type | `\| { statusCode: 429; headers: { 'Retry-After': string }; body: RateLimitExceededResponse; } \| { statusCode: Exclude<ErrorStatus, 429>; headers?: Record<string, string>; body: ErrorResponse; }` |
| `RateLimitExceededResponse` — type | `InferSchema<typeof rateLimitExceededResponseSchema>` |
| `errorResponseSchema` — constant/schema | `{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["error", "message"]; readonly properties: { readonly error: { readonly type: "string"; }; readonly message: { readonly type: "string"; }; readonly details: { readonly type: "object"; readonly additionalProperties: true; }; }; }` |
| `rateLimitExceededResponseSchema` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `toHttpErrorPayload` — function | `(error: unknown)` → `HttpErrorPayload` |

## `packages/http/src/mappers/accounts.ts`

[Source](../../packages/http/src/mappers/accounts.ts). Entry paths: `@borecount/http`, `@borecount/http/mappers`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `toAccountResponse` — function | `(account: AccountEntity)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id", "tenant_id", "ledger_id", "code", "name", "side", "overdraft_policy", "grant_enabled", "currency", "balance_minor", "created_at"]; readonly properties: { ...; }; }, { ...; }>` |

## `packages/http/src/mappers/adjustments.ts`

[Source](../../packages/http/src/mappers/adjustments.ts). Entry paths: `@borecount/http`, `@borecount/http/mappers`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `toAdjustmentResponse` — function | `(result: AdjustmentResult)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["transaction_id", "created"]; readonly properties: { readonly transaction_id: { readonly type: "string"; readonly format: "uuid"; }; readonly created: { ...; }; }; }, { ...; }>` |

## `packages/http/src/mappers/api-keys.ts`

[Source](../../packages/http/src/mappers/api-keys.ts). Entry paths: `@borecount/http`, `@borecount/http/mappers`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `toApiKeyContract` — function | `(key: ApiKeyEntity)` → `ObjectFromSchema<{ readonly type: "object"; readonly required: readonly ["id", "tenant_id", "name", "role", "created_at", "revoked_at"]; readonly properties: { readonly id: { readonly type: "string"; readonly format: "uuid"; }; ... 4 more ...; readonly revoked_at: { ...; }; }; }, { ...; }>` |
| `toListApiKeysResponse` — function | `(keys: ApiKeyEntity[], nextCursor: string \| null)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["data", "next_cursor"]; readonly properties: { readonly data: { readonly type: "array"; readonly items: { readonly type: "object"; readonly required: readonly [...]; readonly properties: { ...; }; }; }; rea...` |
| `toCreateApiKeyResponse` — function | `(result: CreateApiKeyResult)` → `ObjectFromSchema<{ readonly type: "object"; readonly required: readonly ["api_key", "key"]; readonly properties: { readonly api_key: { readonly type: "string"; }; readonly key: { readonly type: "object"; readonly required: readonly ["id", "tenant_id", "name", "role", "created_at", "revoked_at"]; readonly properties:...` |

## `packages/http/src/mappers/assets.ts`

[Source](../../packages/http/src/mappers/assets.ts). Entry paths: `@borecount/http`, `@borecount/http/mappers`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `toAssetResponse` — function | `(asset: Asset)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id", "tenant_id", "code", "scale", "created_at"]; readonly properties: { readonly id: { readonly type: "string"; readonly format: "uuid"; }; readonly tenant_id: { ...; }; readonly code: { ...; }; readonly ...` |

## `packages/http/src/mappers/credit-grants.ts`

[Source](../../packages/http/src/mappers/credit-grants.ts). Entry paths: `@borecount/http`, `@borecount/http/mappers`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `toCreditGrantResponse` — function | `(grant: CreditGrant)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id", "tenant_id", "ledger_id", "account_id", "funding_account_id", "asset_id", "reference", ... 5 more ..., "reversed_by_transaction_id"]; readonly properties: { ...; }; }, { ...; }>` |
| `toCreditBalanceResponse` — function | `(balance: CreditBalance)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["account_id", "asset_id", "ledger_balance_minor", "remaining_minor"]; readonly properties: { readonly account_id: { ...; }; readonly asset_id: { ...; }; readonly ledger_balance_minor: { ...; }; readonly rem...` |
| `toCreditGrantLotResponse` — function | `(lot: CreditGrantLotBalance)` → `{ grant_id: string; reference: string; external_reference: string \| null; created_at: string; expires_at: string \| null; granted_minor: string; reversed_minor: string; consumed_minor: string; compensated_minor: string; expired_minor: string; remaining_minor: string; }` |
| `toCreditGrantExpirationResponse` — function | `(result: CreditGrantExpirationResult)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["as_of", "items"]; readonly properties: { readonly as_of: { readonly type: "string"; readonly format: "date-time"; }; readonly items: { ...; }; }; }, { ...; }>` |
| `toCreditGrantLineageItemResponse` — function | `(allocation: CreditGrantLineage)` → `{ grant_id: string; entry_id: string; transaction_id: string; kind: CreditGrantLineageKind; amount_minor: string; created_at: string; }` |
| `toRefundCreditGrantResponse` — function | `(result: CreditGrantRefundResult)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["grant_id", "transaction_id", "amount_minor", "created"]; readonly properties: { readonly grant_id: { readonly type: "string"; readonly format: "uuid"; }; readonly transaction_id: { ...; }; readonly amount_...` |

## `packages/http/src/mappers/entries.ts`

[Source](../../packages/http/src/mappers/entries.ts). Entry paths: `@borecount/http`, `@borecount/http/mappers`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `toEntryResponse` — function | `(entry: EntryEntity)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id", "transaction_id", "account_id", "signed_amount_minor", "currency", "created_at"]; readonly properties: { ...; }; }, { ...; }>` |

## `packages/http/src/mappers/holds.ts`

[Source](../../packages/http/src/mappers/holds.ts). Entry paths: `@borecount/http`, `@borecount/http/mappers`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `toHoldSummaryResponse` — function | `(hold: HoldSummary)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id", "ledger_id", "reference", "currency", "description", "state", "original_amount_minor", "remaining_amount_minor", "created_at", "applied_at", "voided_at"]; readonly properties: { ...; }; }, { ...; }>` |
| `toHoldEntryResponse` — function | `(entry: HoldEntry)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id", "account_id", "signed_amount_minor", "currency", "created_at"]; readonly properties: { readonly id: { readonly type: "string"; readonly format: "uuid"; }; readonly account_id: { ...; }; readonly signe...` |
| `toHoldCaptureResponse` — function | `(capture: HoldCapture)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id", "reference", "amount_minor", "currency", "created_at"]; readonly properties: { readonly id: { readonly description: "Posted capture transaction UUID."; readonly type: "string"; readonly format: "uuid"...` |
| `toHoldCreditAllocationResponse` — function | `(allocation: HoldCreditAllocation)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id", "hold_entry_id", "account_id", "grant_id", "amount_minor", "created_at"]; readonly properties: { ...; }; }, { ...; }>` |

## `packages/http/src/mappers/ledgers.ts`

[Source](../../packages/http/src/mappers/ledgers.ts). Entry paths: `@borecount/http`, `@borecount/http/mappers`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `toTrialBalanceResponse` — function | `(trialBalance: TrialBalance)` → `ObjectFromSchema<{ readonly type: "object"; readonly required: readonly ["ledger_id", "accounts", "total_debits", "total_credits"]; readonly properties: { readonly ledger_id: { readonly type: "string"; readonly format: "uuid"; }; readonly accounts: { ...; }; readonly total_debits: { ...; }; readonly total_credits: {...` |

## `packages/http/src/mappers/pagination.ts`

[Source](../../packages/http/src/mappers/pagination.ts). Entry paths: `@borecount/http`, `@borecount/http/mappers`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `toPaginatedResponse` — function | `(page: PaginatedResult<Source>, mapItem: (item: Source) => Target)` → `{ data: Target[]; next_cursor: string \| null; }` |

## `packages/http/src/mappers/reconciliation.ts`

[Source](../../packages/http/src/mappers/reconciliation.ts). Entry paths: `@borecount/http`, `@borecount/http/mappers`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `toReconRuleResponse` — function | `(rule: ReconRule)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id", "tenant_id", "name", "description", "criteria", "created_at"]; readonly properties: { readonly id: { readonly type: "string"; readonly format: "uuid"; }; ... 4 more ...; readonly created_at: { ...; };...` |
| `toReconUploadResponse` — function | `(upload: ReconUpload)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["upload_id", "tenant_id", "source", "record_count", "created_at"]; readonly properties: { readonly upload_id: { ...; }; readonly tenant_id: { ...; }; readonly source: { ...; }; readonly record_count: { ...;...` |
| `toReconRecordResponse` — function | `(record: ReconRecordListItem)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id", "external_id", "amount_minor", "currency", "reference", "description", "occurred_at"]; readonly properties: { ...; }; }, { ...; }>` |
| `toReconResultResponse` — function | `(result: ReconResult)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id", "run_id", "external_record_id", "external_id", "transaction_id", "status", "reason", "candidate_transaction_ids", "created_at"]; readonly properties: { ...; }; }, { ...; }>` |
| `toReconRunSummaryResponse` — function | `(run: ReconRunSummary)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id", "tenant_id", "ledger_id", "upload_id", "matching_rule_ids", "strategy", "status", "dry_run", ... 6 more ..., "completed_at"]; readonly properties: { ...; }; }, { ...; }>` |
| `toReconRunResponse` — function | `(run: ReconRun)` → `ObjectFromSchema<{ readonly required: readonly ["id", "tenant_id", "ledger_id", "upload_id", "matching_rule_ids", "strategy", "status", "dry_run", "matched_count", "unmatched_external_count", "unmatched_internal_count", ... 4 more ..., "results"]; readonly properties: { ...; }; readonly type: "object"; readonly addi...` |

## `packages/http/src/mappers/statements.ts`

[Source](../../packages/http/src/mappers/statements.ts). Entry paths: `@borecount/http`, `@borecount/http/mappers`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `toAccountStatementResponse` — function | `(statement: AccountStatement)` → `ObjectFromSchema<{ readonly type: "object"; readonly description: "A bounded account statement ordered by (effective_at, id). Across all cursor pages, opening plus the sum of each movement delta equals closing for posted, reserved, and available minor units."; readonly additionalProperties: false; readonly required:...` |
| `toCreditLotStatementResponse` — function | `(statement: CreditLotStatement)` → `ObjectFromSchema<{ readonly type: "object"; readonly description: "A bounded credit-capacity statement ordered by (created_at, id). Across all cursor pages, opening_available_minor plus the sum of available_delta_minor equals closing_available_minor."; readonly additionalProperties: false; readonly required: readonl...` |

## `packages/http/src/mappers/transactions.ts`

[Source](../../packages/http/src/mappers/transactions.ts). Entry paths: `@borecount/http`, `@borecount/http/mappers`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `toTransactionResponse` — function | `(transaction: TransactionEntity)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["id", "tenant_id", "ledger_id", "reference", "currency", "description", "metadata", "related_transaction_id", "relation_type", "effective_at", "created_at"]; readonly properties: { ...; }; }, { ...; }>` |
| `toCreateTransactionResponse` — function | `(result: CreateTransactionResult)` → `ObjectFromSchema<{ readonly type: "object"; readonly additionalProperties: false; readonly required: readonly ["transaction_id", "created"]; readonly properties: { readonly transaction_id: { readonly type: "string"; readonly format: "uuid"; }; readonly created: { ...; }; }; }, { ...; }>` |

## `packages/http/src/query/list-filter-fields.ts`

[Source](../../packages/http/src/query/list-filter-fields.ts). Entry paths: `@borecount/http`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `assetFilterFields` — constant/schema | `{ id: { readonly kind: "uuid"; }; code: { pattern: string; kind: "string"; }; scale: { kind: "integer"; ordered: true; minimum: number; maximum: number; }; created_at: { target: string; kind: "date-time"; ordered: true; }; }` |
| `accountFilterFields` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `transactionFilterFields` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `entryFilterFields` — constant/schema | `{ id: { readonly kind: "uuid"; }; transaction_id: { target: string; kind: "uuid"; }; account_id: { target: string; kind: "uuid"; }; signed_amount_minor: { target: string; kind: "integer-string"; ordered: true; }; currency: { readonly kind: "string"; }; created_at: { target: string; kind: "date-time"; ordered: true; }; }` |
| `ledgerFilterFields` — constant/schema | `{ id: { readonly kind: "uuid"; }; name: { readonly kind: "string"; }; created_at: { target: string; kind: "date-time"; ordered: true; }; }` |
| `apiKeyFilterFields` — constant/schema | `{ id: { readonly kind: "uuid"; }; name: { readonly kind: "string"; }; role: { kind: "enum"; values: string[]; }; created_at: { target: string; kind: "date-time"; ordered: true; }; revoked_at: { nullable: true; target: string; kind: "date-time"; ordered: true; }; }` |
| `creditGrantFilterFields` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditLineageFilterFields` — constant/schema | `{ grant_id: { target: string; kind: "uuid"; }; entry_id: { target: string; kind: "uuid"; }; transaction_id: { target: string; kind: "uuid"; }; kind: { kind: "enum"; values: string[]; }; amount_minor: { target: string; kind: "integer-string"; ordered: true; }; created_at: { target: string; kind: "date-time"; ordered: true; }; }` |
| `holdSummaryFilterFields` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `holdEntryFilterFields` — constant/schema | `{ id: { readonly kind: "uuid"; }; account_id: { target: string; kind: "uuid"; }; signed_amount_minor: { target: string; kind: "integer-string"; ordered: true; }; currency: { readonly kind: "string"; }; created_at: { target: string; kind: "date-time"; ordered: true; }; }` |
| `holdCaptureFilterFields` — constant/schema | `{ id: { readonly kind: "uuid"; }; reference: { readonly kind: "string"; }; amount_minor: { target: string; kind: "integer-string"; ordered: true; }; currency: { readonly kind: "string"; }; created_at: { target: string; kind: "date-time"; ordered: true; }; }` |
| `holdCreditAllocationFilterFields` — constant/schema | `{ id: { readonly kind: "uuid"; }; hold_entry_id: { target: string; kind: "uuid"; }; account_id: { target: string; kind: "uuid"; }; grant_id: { target: string; kind: "uuid"; }; amount_minor: { target: string; kind: "integer-string"; ordered: true; }; created_at: { target: string; kind: "date-time"; ordered: true; }; }` |
| `balanceHistoryFilterFields` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconRuleFilterFields` — constant/schema | `{ id: { readonly kind: "uuid"; }; name: { readonly kind: "string"; }; description: { readonly kind: "string"; readonly nullable: true; }; created_at: { target: string; kind: "date-time"; ordered: true; }; }` |
| `reconUploadListFilterFields` — constant/schema | `{ id: { readonly kind: "uuid"; }; source: { readonly kind: "string"; }; created_at: { target: string; kind: "date-time"; ordered: true; }; }` |
| `reconRunListFilterFields` — constant/schema | `{ id: { readonly kind: "uuid"; }; ledger_id: { target: string; kind: "uuid"; }; upload_id: { target: string; kind: "uuid"; }; status: { kind: "enum"; values: string[]; }; started_at: { target: string; kind: "date-time"; ordered: true; }; }` |
| `reconResultListFilterFields` — constant/schema | `{ id: { readonly kind: "uuid"; }; run_id: { target: string; kind: "uuid"; }; external_record_id: { nullable: true; target: string; kind: "uuid"; }; external_id: { target: string; kind: "string"; nullable: true; }; transaction_id: { nullable: true; target: string; kind: "uuid"; }; status: { kind: "enum"; values: string[]; }; reason: { readonly kind: "string"; }; created_at: { target: string; kind: "date-time"; ordered: true; }; }` |

## `packages/http/src/query/list-filter.ts`

[Source](../../packages/http/src/query/list-filter.ts). Entry paths: `@borecount/http`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `MAX_WHERE_LENGTH` — constant/schema | `8192` |
| `FilterKind` — type | `\| 'string' \| 'uuid' \| 'boolean' \| 'number' \| 'integer' \| 'integer-string' \| 'date-time' \| 'enum'` |
| `FilterField` — type | `{ target?: string; nullable?: boolean; values?: readonly (string \| number)[]; ordered?: boolean; } & ( \| { kind: 'integer'; minimum: number; maximum: number } \| { kind: 'string'; pattern?: string } \| { kind: Exclude<FilterKind, 'integer' \| 'string'>; minimum?: never; maximum?: never } )` |
| `FilterFields` — type | `Readonly<Record<string, FilterField>>` |
| `parseWhere` — function | `(raw: unknown, fields: FilterFields)` → `T \| null \| undefined` |
| `whereFieldsToJsonSchema` — function | `(fields: FilterFields)` → `UnknownRecord` |
| `whereQueryProperty` — function | `(fields: FilterFields)` → `UnknownRecord` |
| `readWhereParameter` — function | `(url: string, fields: FilterFields)` → `T \| null \| undefined` |
| `invalidWhereError` — function | `()` → `Error & { validation: unknown[]; validationContext: string; }` |

## `packages/http/src/query/pagination.ts`

[Source](../../packages/http/src/query/pagination.ts). Entry paths: `@borecount/http`, `@borecount/http/query/pagination`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `resolveLimit` — function | `(value: number \| undefined)` → `number` |
| `parseLimitQuery` — function | `(value: unknown)` → `number \| null` |
| `parseCursorQuery` — function | `(value: unknown)` → `string \| null` |
| `parseUuidQuery` — function | `(value: unknown)` → `string \| null` |

## `packages/http/src/route-core.ts`

[Source](../../packages/http/src/route-core.ts). Entry paths: `@borecount/http`, `@borecount/http/route-core`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `ErrorResponder` — type | `(error: unknown) => ReturnType` |
| `withErrorHandling` — function | `(handler: () => Promise<T>, onError: ErrorResponder<T>)` → `Promise<T>` |
| `AdjustmentAuthorizationContext` — type | `{ readonly request: Request; readonly direction: 'credit' \| 'debit'; readonly tenantId: string; readonly apiKeyId: string; readonly apiKeyRole: ApiKeyRole; readonly body: Readonly<Omit<CreateAdjustmentRequest, 'attributes'>> & { readonly attributes?: ReadonlyJsonObject; }; }` |
| `AdjustmentAuthorizationHook` — type | `( context: AdjustmentAuthorizationContext<Request>, ) => { readonly actorId: string } \| Promise<{ readonly actorId: string }>` |
| `LedgerAdapterOptions` — type | `{ /** Supply host policy, or explicitly trust caller actor assertions with false. */ authorizeAdjustment: AdjustmentAuthorizationHook<Request> \| false; }` |

## `packages/http/src/route-specs.ts`

[Source](../../packages/http/src/route-specs.ts). Entry paths: `@borecount/http`, `@borecount/http/route-specs`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `defaultErrorResponses` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |

## `packages/http/src/schema-types.ts`

[Source](../../packages/http/src/schema-types.ts). Entry paths: `@borecount/http`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `InferSchema` — type | `Schema extends { readonly nullable: true } ? InferNonNullableSchema<Schema> \| null : InferNonNullableSchema<Schema>` |

## `packages/http/src/test/harness.ts`

[Source](../../packages/http/src/test/harness.ts). Entry paths: `@borecount/http/test/harness`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `ContractCheck` — type | `{ name: string; assert: () => void; }` |
| `ContractAdapterRunner` — type | `{ name: 'fastify' \| 'express'; }` |
| `ContractHarness` — type | `{ run: (checks: ContractCheck[]) => void; runForAdapters: (adapters: ContractAdapterRunner[], checks: ContractCheck[]) => void; }` |
| `createContractHarness` — function | `()` → `ContractHarness` |

## `packages/http/src/validation-utils.ts`

[Source](../../packages/http/src/validation-utils.ts). Entry paths: `@borecount/http`, `@borecount/http/validation-utils`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `isRecord` — function | `(value: unknown)` → `boolean` |
| `parseUuidParam` — function | `(value: unknown, key: T)` → `Record<T, string> \| null` |

## `packages/postgres-adapter/src/application-services.ts`

[Source](../../packages/postgres-adapter/src/application-services.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `createAccountService` — function | `(client: DbClient)` → `AccountService` |
| `createAdjustmentService` — function | `(client: DbClient)` → `AdjustmentService` |
| `createAssetService` — function | `(client: DbClient)` → `AssetService` |
| `createApiKeyService` — function | `(client: DbClient, credentialLookupClient?: DbClient)` → `ApiKeyService` |
| `createBalanceService` — function | `(client: DbClient)` → `BalanceService` |
| `createCreditGrantService` — function | `(client: DbClient)` → `CreditGrantService` |
| `createHoldService` — function | `(client: DbClient)` → `HoldService` |
| `createLedgerService` — function | `(client: DbClient)` → `LedgerService` |
| `createReconciliationService` — function | `(client: DbClient)` → `ReconciliationService` |
| `createStatementService` — function | `(client: DbClient)` → `StatementService` |
| `createTransactionService` — function | `(client: DbClient)` → `TransactionService` |
| `createApplicationServices` — function | `(client: DbClient, credentialLookupClient?: DbClient)` → `ApplicationServices` |

## `packages/postgres-adapter/src/client.ts`

[Source](../../packages/postgres-adapter/src/client.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DrizzleDatabase` — type | `PostgresJsDatabase<BorecountSchema & THostSchema>` |
| `CreateDbClientOptions` — interface | `databaseUrl?: string`; `max?: number`; `idleTimeoutSeconds?: number`; `connectTimeoutSeconds?: number`; `hostSchema?: THostSchema` |
| `DbClient` — interface | `sql: Sql`; execute `(operation: string, action: (db: DrizzleDatabase<THostSchema>) => Promise<T>)` → `Promise<T>`; runTx `(operation: string, action: (tx: DrizzleDatabase<THostSchema>) => Promise<T>)` → `Promise<T>`; runTenantTx `(tenantId: string, operation: string, action: (tx: DrizzleDatabase<THostSchema>) => Promise<T>)` → `Promise<T>` |
| `createDbClient` — function | `(options: CreateDbClientOptions<THostSchema> = {})` → `DbClient<THostSchema>` |

## `packages/postgres-adapter/src/drizzle-config.ts`

[Source](../../packages/postgres-adapter/src/drizzle-config.ts). Entry paths: `@borecount/postgres-adapter`, `@borecount/postgres-adapter/drizzle-config`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `borecountDrizzleSchemaPath` — constant/schema | `string` |

## `packages/postgres-adapter/src/migrations.ts`

[Source](../../packages/postgres-adapter/src/migrations.ts). Entry paths: `@borecount/postgres-adapter/migrations`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `borecountMigrationsPath` — constant/schema | `string` |

## `packages/postgres-adapter/src/repositories/account-repository.ts`

[Source](../../packages/postgres-adapter/src/repositories/account-repository.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DrizzleAccountRepository` — class | constructor `(private readonly client: DbClient)`<br>create `(input: CreateAccountInput)` → `Promise<AccountEntity>`<br>findById `(tenantId: string, accountId: string)` → `Promise<AccountEntity \| null>`<br>list `(query: AccountPaginationQuery)` → `Promise<PaginatedResult<AccountEntity>>` |

## `packages/postgres-adapter/src/repositories/adjustment-repository.ts`

[Source](../../packages/postgres-adapter/src/repositories/adjustment-repository.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DrizzleAdjustmentRepository` — class | constructor `(private readonly client: DbClient)`<br>create `(direction: AdjustmentDirection, input: CreateAdjustmentInput)` → `Promise<AdjustmentResult>` |

## `packages/postgres-adapter/src/repositories/api-key-repository.ts`

[Source](../../packages/postgres-adapter/src/repositories/api-key-repository.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DrizzleApiKeyRepository` — class | constructor `(private readonly client: DbClient, private readonly credentialLookupClient?: DbClient)`<br>findActiveByHash `(keyHash: string)` → `Promise<ApiKeyEntity \| null>`<br>findById `(apiKeyId: string)` → `Promise<ApiKeyEntity \| null>`<br>create `(input: { tenantId: string; name: string; role: ApiKeyRole; keyHash: string; })` → `Promise<ApiKeyEntity>`<br>list `(query: PaginationQuery<typeof apiKeyListFilter>)` → `Promise<PaginatedResult<ApiKeyEntity>>`<br>revoke `(tenantId: string, apiKeyId: string)` → `Promise<boolean>` |

## `packages/postgres-adapter/src/repositories/asset-repository.ts`

[Source](../../packages/postgres-adapter/src/repositories/asset-repository.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DrizzleAssetRepository` — class | constructor `(private readonly client: DbClient)`<br>create `(input: CreateAssetInput)` → `Promise<Asset>`<br>findById `(tenantId: string, assetId: string)` → `Promise<Asset \| null>`<br>list `(query: PaginationQuery<typeof assetListFilter>)` → `Promise<PaginatedResult<Asset>>` |

## `packages/postgres-adapter/src/repositories/balance-repository.ts`

[Source](../../packages/postgres-adapter/src/repositories/balance-repository.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DrizzleBalanceRepository` — class | constructor `(private readonly client: DbClient)`<br>getTrialBalance `(query: LedgerTrialBalanceQuery)` → `Promise<TrialBalance>`<br>getAt `(query: BalanceAtQuery)` → `Promise<HistoricalBalance>`<br>listHistory `(query: BalanceHistoryQuery)` → `Promise<PaginatedResult<BalanceSnapshotEvent>>` |

## `packages/postgres-adapter/src/repositories/credit-grant-repository.ts`

[Source](../../packages/postgres-adapter/src/repositories/credit-grant-repository.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DrizzleCreditGrantRepository` — class | constructor `(private readonly client: DbClient)`<br>create `(input: CreateCreditGrantInput)` → `Promise<CreditGrantResult>`<br>reverse `(input: ReverseCreditGrantInput)` → `Promise<CreditGrantResult>`<br>refund `(input: RefundCreditGrantInput)` → `Promise<CreditGrantRefundResult>`<br>findById `(tenantId: string, grantId: string)` → `Promise<CreditGrant \| null>`<br>getBalance `(tenantId: string, accountId: string)` → `Promise<CreditBalance>`<br>list `(query: CreditGrantListQuery)` → `Promise<PaginatedResult<CreditGrant>>`<br>listLots `(query: CreditLotListQuery)` → `Promise<PaginatedResult<CreditGrantLotBalance>>`<br>listLineage `(query: CreditLineageQuery)` → `Promise<PaginatedResult<CreditGrantLineage>>`<br>previewExpirations `(input: ProcessCreditGrantExpirationsInput)` → `Promise<CreditGrantExpirationResult>`<br>runExpirations `(input: ProcessCreditGrantExpirationsInput)` → `Promise<CreditGrantExpirationResult>` |

## `packages/postgres-adapter/src/repositories/hold-repository.ts`

[Source](../../packages/postgres-adapter/src/repositories/hold-repository.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DrizzleHoldRepository` — class | constructor `(private readonly client: DbClient)`<br>create `(input: CreateHoldInput)` → `Promise<CreateHoldResult>`<br>commit `(input: CommitHoldInput)` → `Promise<CommitHoldResult>`<br>void `(input: VoidHoldInput)` → `Promise<VoidHoldResult>` |

## `packages/postgres-adapter/src/repositories/ledger-repository.ts`

[Source](../../packages/postgres-adapter/src/repositories/ledger-repository.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DrizzleLedgerRepository` — class | constructor `(private readonly client: DbClient)`<br>create `(input: CreateLedgerInput)` → `Promise<LedgerEntity>`<br>findById `(tenantId: string, id: string)` → `Promise<LedgerEntity \| null>`<br>list `(query: PaginationQuery<typeof ledgerListFilter>)` → `Promise<PaginatedResult<LedgerEntity>>` |

## `packages/postgres-adapter/src/repositories/reconciliation-repository.ts`

[Source](../../packages/postgres-adapter/src/repositories/reconciliation-repository.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DrizzleReconciliationRepository` — class | constructor `(private readonly client: DbClient)`<br>ingest `(input: IngestReconRecordsInput)` → `Promise<ReconUpload>`<br>getUpload `(tenantId: string, uploadId: string)` → `Promise<ReconUpload \| null>`<br>listUploads `(query: PaginationQuery<typeof reconUploadListFilter>)` → `Promise<PaginatedResult<ReconUpload>>`<br>listRuns `(query: PaginationQuery<typeof reconRunListFilter>)` → `Promise<PaginatedResult<ReconRunSummary>>`<br>listRecords `(query: ReconRecordPaginationQuery)` → `Promise<PaginatedResult<ReconRecordListItem> \| null>`<br>createRule `(input: CreateReconRuleInput)` → `Promise<ReconRule>`<br>listRules `(query: PaginationQuery<typeof reconRuleListFilter>)` → `Promise<PaginatedResult<ReconRule>>`<br>listResults `(query: ReconResultPaginationQuery)` → `Promise<PaginatedResult<ReconResult> \| null>`<br>getRule `(tenantId: string, ruleId: string)` → `Promise<ReconRule \| null>`<br>run `(input: RunReconInput)` → `Promise<ReconRun>`<br>getRun `(tenantId: string, runId: string)` → `Promise<ReconRun \| null>` |

## `packages/postgres-adapter/src/repositories/statement-repository.ts`

[Source](../../packages/postgres-adapter/src/repositories/statement-repository.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DrizzleStatementRepository` — class | constructor `(private readonly client: DbClient)`<br>getAccountStatement `(query: AccountStatementQuery)` → `Promise<AccountStatement>`<br>getCreditLotStatement `(query: CreditLotStatementQuery)` → `Promise<CreditLotStatement>` |

## `packages/postgres-adapter/src/repositories/tenant-repository.ts`

[Source](../../packages/postgres-adapter/src/repositories/tenant-repository.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DrizzleTenantRepository` — class | constructor `(private readonly client: DbClient)`<br>create `(input: { name: string; })` → `Promise<{ id: string; name: string; createdAt: Date; }>` |

## `packages/postgres-adapter/src/repositories/transaction-repository.ts`

[Source](../../packages/postgres-adapter/src/repositories/transaction-repository.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DrizzleTransactionRepository` — class | constructor `(private readonly client: DbClient)`<br>create `(input: CreateTransactionInput)` → `Promise<CreateTransactionResult>`<br>postCreditGrantInTx `(tx: PostgresJsDatabase<typeof schema>, input: CreateTransactionInput)` → `Promise<CreateTransactionResult>`<br>postCreditGrantReversalInTx `(tx: PostgresJsDatabase<typeof schema>, input: CreateTransactionInput & { relatedTransactionId: string; relationType: 'REVERSAL'; })` → `Promise<CreateTransactionResult>`<br>postCreditGrantExpirationInTx `(tx: PostgresJsDatabase<typeof schema>, input: CreateTransactionInput)` → `Promise<CreateTransactionResult>`<br>postAdjustmentInTx `(tx: PostgresJsDatabase<typeof schema>, input: CreateTransactionInput)` → `Promise<CreateTransactionResult>`<br>postCreditGrantRefundInTx `(tx: PostgresJsDatabase<typeof schema>, input: CreateTransactionInput)` → `Promise<CreateTransactionResult>`<br>createBulk `(input: BulkCreateTransactionInput)` → `Promise<BulkCreateTransactionResult>`<br>reverse `(input: ReverseTransactionInput)` → `Promise<ReverseTransactionResult>`<br>correct `(input: CorrectTransactionInput)` → `Promise<CorrectTransactionResult>`<br>list `(query: TransactionPaginationQuery)` → `Promise<PaginatedResult<TransactionEntity>>`<br>findById `(tenantId: string, transactionId: string)` → `Promise<TransactionEntity \| null>`<br>listEntries `(query: PaginationQuery<typeof entryListFilter>)` → `Promise<PaginatedResult<EntryEntity>>` |

## `packages/postgres-adapter/src/repository-types.ts`

[Source](../../packages/postgres-adapter/src/repository-types.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `DatabaseErrorLike` — interface | `code?: unknown`; `cause?: unknown` |
| `CursorPage` — interface | `rows: Row[]`; `nextCursor: string \| null` |

## `packages/postgres-adapter/src/schema.ts`

[Source](../../packages/postgres-adapter/src/schema.ts). Entry paths: `@borecount/postgres-adapter`, `@borecount/postgres-adapter/schema`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `tenants` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `assets` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `accountSideEnum` — constant/schema | `PgEnum<[string, ...string[]]>` |
| `overdraftPolicyEnum` — constant/schema | `PgEnum<["ALLOW", "DISALLOW"]>` |
| `apiKeys` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `ledgers` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `accounts` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `holdStateEnum` — constant/schema | `PgEnum<["HELD", "APPLIED", "VOIDED"]>` |
| `transactionRelationTypeEnum` — constant/schema | `PgEnum<["REVERSAL", "CORRECTION"]>` |
| `balanceSnapshotEventTypeEnum` — constant/schema | `PgEnum<["TX_APPLIED", "HOLD_CREATED", "HOLD_COMMITTED", "HOLD_VOIDED", "ADJUSTMENT"]>` |
| `reconRunStatusEnum` — constant/schema | `PgEnum<["pending", "running", "completed", "failed"]>` |
| `reconResultStatusEnum` — constant/schema | `PgEnum<["matched", "unmatched_external", "unmatched_internal", "mismatched", "conflict"]>` |
| `holds` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `holdEntries` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `transactions` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `entries` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditGrants` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditGrantEntryKindEnum` — constant/schema | `PgEnum<["ISSUANCE", "REVERSAL", "CONSUMPTION", "COMPENSATION", "EXPIRATION", "REFUND"]>` |
| `creditGrantEntries` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditGrantHoldAllocations` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `creditGrantCapacityVersions` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `balanceSnapshots` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconUploads` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconRecords` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconRules` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconRuns` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |
| `reconResults` — constant/schema | Runtime schema/typed constant; inferred DTO/value contract is in the linked source and OpenAPI |

## `packages/postgres-adapter/src/tenant-provisioning.ts`

[Source](../../packages/postgres-adapter/src/tenant-provisioning.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `createTenantProvisioningService` — function | `(client: DbClient)` → `TenantProvisioningService` |

## `packages/postgres-adapter/src/unit-of-work.ts`

[Source](../../packages/postgres-adapter/src/unit-of-work.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `PostgresUnitOfWork` — class | constructor `(private readonly client: DbClient<THostSchema>)`<br>run `(tenantId: TenantId, work: (context: UnitOfWorkContext<THostSchema>) => Promise<T>)` → `Promise<T>` |
| `createUnitOfWork` — function | `(client: DbClient<THostSchema>)` → `AdapterUnitOfWork<THostSchema>` |

## `packages/postgres-adapter/src/unit-of-work/context.ts`

[Source](../../packages/postgres-adapter/src/unit-of-work/context.ts). Entry paths: `@borecount/postgres-adapter`.

| Export / kind | Fields, parameters and result |
| --- | --- |
| `AdapterUnitOfWork` — type | `UnitOfWork<UnitOfWorkContext<THostSchema>>` |
| `UnitOfWorkContext` — interface | extends `ApplicationUnitOfWorkContext`; `readonly tx: DrizzleDatabase<THostSchema>`; `readonly provisioning: TenantProvisioningService` |

