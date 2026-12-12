# Contributor Workflow

Read the sections relevant to the task; repository-wide rules remain in `AGENTS.md`.

## Commands
- `bun install` — install dependencies
- `bun test` — run tests
- `bun run lint` — lint
- `bun run typecheck` — type check
- `bun run db:generate` — generate a named migration from the Drizzle schema
- `bun run db:migrate` — apply migrations

## Repo Map
- `packages/*` — all source; each package has its own `src/` (tests live beside code or in `test/integration/`)
- `drizzle/`, `drizzle.config.ts` — SQL migrations and Drizzle config
- `scripts/` — release, DB, and verification scripts
- `docs/` — ADRs, runbooks, schema and product docs
- `.github/` — CI workflows and PR template

## Local Setup
```sh
docker compose up -d          # PostgreSQL on :5432, test DB on :5433
cp .env.example .env          # configure DATABASE_URL
bun install
bunx drizzle-kit migrate
```

The reference API demo app lives in a separate repository. This repository owns the reusable packages, migrations, and HTTP/OpenAPI contract.

## Environment Variables
- `DATABASE_URL` — `postgresql://luxledger:luxledger@127.0.0.1:5432/luxledger`
- `DATABASE_URL_TEST` — `postgresql://luxledger:luxledger@127.0.0.1:5433/luxledger_test`
- `NODE_ENV` — `development` | `production` | `test`

## Git and Linear Procedures

Follow root [AGENTS.md](../AGENTS.md) for branch names, authorization, privacy, and verification.
Keep one issue, branch, and PR per change. Fetch `origin main` before creating a branch and reuse
the task branch for follow-up work. Prepare PR prose in a file and use `gh pr create --body-file`.
Include What, Why, How to test, and Risks. Keep PRs small and map acceptance criteria to verification
evidence. Record commands, results, and remaining gaps. Keep private issue context out of public PRs.

Move authorized Linear work through **Todo → In Progress → In Review → Done**. Start **In Progress**
when implementing. Move to **In Review** after implementation, applicable checks, and PR creation,
including draft PRs in a stack. This signals implementation readiness. Keep `blockedBy` links
throughout review because they govern merge order. Move to **Done** only after a human-approved merge
into main and required verification. Continue other eligible work while reviews are pending.

### Stacked Pull Requests

**Choose a base.** Branch independent work from freshly fetched `origin/main`. For example, open
`codex/LL-123-harness` against `main`. Once that PR is in **In Review**, a dependent task can branch
`codex/LL-124-scenario` from its published, tested head if the contract is stable. Check the remote
head and its verification before branching. Open the scenario PR with
`gh pr create --draft --base codex/LL-123-harness --head codex/LL-124-scenario --body-file <file>`.
Record the prerequisite PR, exact base SHA, and checks in the PR and handoff. Early review is welcome.
Keep the child draft while its dependencies are unmerged. Never merge it into the harness branch.

**Limit dependencies.** With multiple unmerged prerequisites, prefer independent ready work or wait
until only one prerequisite remains unmerged. Default to three unmerged PRs along a chain. A conflict
or unstable contract pauses that chain only.

**Use an approved integration base.** A temporary integration branch can serve as the base of a draft
child PR without a PR of its own. Get explicit approval and name the branch owner. Combine only the
published heads of the required, stable prerequisite PRs in **In Review** with green CI. Inspect the
combined diff against main and verify the exact combined commit with the applicable
`AGENTS.md` gates, including `bun run contract:verify` before publishing. Record the prerequisite PRs
and SHAs, the combined diff, the integration base SHA, and the check results in the child PR and
handoff. Check GitHub CI on the draft child. Revalidate and record the combined base after every
update. Keep the integration branch until all children have been retargeted. Never merge the
integration branch into main or merge a child into the integration branch.

**Isolate work.** Inspect status before editing and use separate worktrees for simultaneous changes.
Use separate disposable database targets and ports for concurrent database suites, or run suites
sharing a target sequentially. Never run concurrent resets against the same target.

**Apply parent review changes.** Fetch the updated parent, verify its new head, and merge it into the
child without rewriting history if the merge is clean. Confirm the diff against the updated parent,
rerun affected gates, and update the recorded base SHA and verification. Keep the existing child PR
and its review discussion. Stop that chain and continue independent work if synchronization is unsafe.

**Retarget after merge.** Keep prerequisite branches until all descendants have been retargeted, and
ensure every dependency has landed before retargeting a child to main. Fetch main and inspect
`git log origin/main..HEAD` and `git diff origin/main...HEAD`. After a squash merge, old prerequisite
commits can remain in the child's ancestry and the three-dot diff can still show their changes.
Prefer a clean, non-rewriting merge of `origin/main` into the child if it yields a child-only diff.
Inspect the log again after synchronization. If old prerequisite commits or temporary integration
commits still appear, record **Squash and merge** as the required final merge method in the PR and
handoff. A merge commit would bring those commits into main, and a rebase merge can replay them.
Review the squash commit message for child-only scope. If squash is unavailable or the child-only
diff cannot be verified, pause the chain and get explicit authorization for `rebase --onto` or
cherry-picking onto a fresh branch, and for any needed `--force-with-lease`. Before using another
merge method after authorized cleanup, verify that the log and diff contain only child changes.
Preserve existing review comments when possible. See [GitHub merge methods](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/merging-a-pull-request).

Retarget the existing PR to main only after checking the child-only diff locally, then confirm the
GitHub **Files changed** diff and rerun affected local gates. Once CI is green on the final head/base,
mark the PR **Ready for review** (for example, with `gh pr ready <number>`). Obtain fresh human
approval of that head/base before the human merges. Prior approvals provide review history.
If changing the base alone leaves CI on the old base, trigger a fresh supported PR event on the same
PR, such as a head update after retargeting or reopening it. Verify the resulting run against the
final target. GitHub's [pull request event documentation](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request)
lists the default CI triggers.

**Verify the merge gate.** CI has no PR base-branch filter. Branch Naming checks the head branch and
OpenAPI Contract Governance checks the CI checkout. Check the actual PR jobs. Verify main's
protection and rulesets for required reviews and checks, stale approval dismissal, and bypasses.
Also verify merge options and branch deletion settings. Report missing or inaccessible settings to
the repository owner. Keep the human approval and green CI gate regardless of GitHub settings.
Direct commits to main, agent approval, auto-merge, and merge into prerequisite branches are prohibited.

## Boundary Review Checklist

Before finishing a change, verify:

- the package dependency direction still points inward toward `core`;
- new imports use public exports and do not create cross-boundary coupling;
- public exports, barrel files, declaration build inputs, and package metadata remain aligned;
- all package-local instructions applicable to the changed files were followed;
- documentation distinguishes current behavior from intended architecture; and
- the verification commands match the type of change described above.
