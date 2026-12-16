# Release procedure and identity

## Target identity

- Repository: `arshahem-maker/Finanz-India-Demo`, default branch `main`.
- Hosting: the existing Vercel project linked in this checkout. Production alias `https://finanz-india-demo.vercel.app`.
- Merge method: merge commit only (`gh pr merge --merge`). Squash and rebase merges are allowed by the repository but are not used, so each phase keeps its branch history visible on `main`.
- Branch protection: none is configured on `main`. The gate is the `CI / verify` workflow, which must be green before merge. No independent approval is required by repository rules.

## Release identity

`GET /api/version` returns:

```json
{
  "sha": "<40-char commit>",
  "shortSha": "<7-char>",
  "environment": "production | preview | development | unknown"
}
```

- `sha` comes from `VERCEL_GIT_COMMIT_SHA`, read at request time. It is `"unknown"` when the host does not inject a valid SHA, for example on a laptop.
- The response carries `Cache-Control: no-store`, so a rollback is visible immediately.
- No project ID, account ID, domain or secret is included. Those fields are never read.

## Smoke procedure (read-only)

```bash
npm run smoke:release -- --base https://finanz-india-demo.vercel.app --expect-sha <merge-commit-sha>
```

The script issues three GET requests: `/`, `/api/health` and `/api/version`. It exits 0 only when:

1. `/` and `/api/health` return 200, and health reports `ok: true`.
2. `/api/version` returns 200 with a well-formed release object.
3. The deployed `sha` equals `--expect-sha`.

It does not write anything. Do not run the mutating `e2e/prod-smoke.spec.ts` against production; it creates a partner journey and is gated on `BASE_URL`.

## Deployment verification sequence

1. Merge the PR with `gh pr merge --merge --match-head-commit <head-sha>`.
2. Confirm the merge commit has two parents and that its second parent is the tested head.
3. Watch the `push` CI run on `main` for the merge commit with `gh run watch <id> --exit-status`.
4. Wait for the Vercel production deployment whose `githubCommitSha` equals the merge commit and whose state is `READY`. Do not deploy manually unless Git integration failed; if it did, deploy a clean checkout of the exact merge commit.
5. Run the smoke command above against the production alias with `--expect-sha` set to the merge commit.
6. Record the deployment ID, alias and smoke output in the private release ledger and on the PR.

## Rollback

- Application rollback: promote or restore the last verified `READY` production deployment in the Vercel dashboard. Instant rollback keeps the alias and does not touch data.
- Schema: P00 has no migration. Later phases must check schema compatibility before any rollback. A Vercel rollback does not undo database changes.
- Correction after rollback: a repair PR on `main` through the same gates and merge method.
