# Decisions

Each entry: conflict, evidence, decision, rejected alternative, user impact, reversible path.

## D-001 · Release identity comes from the host commit SHA, read at request time

- **Conflict.** The brief asks for a build-revision identifier that a smoke script can check against the deployed SHA.
- **Evidence.** Vercel injects `VERCEL_GIT_COMMIT_SHA` and `VERCEL_ENV` into the runtime environment. A build-time `NEXT_PUBLIC_` value would be baked into the bundle and would not change on an instant rollback to an older immutable deployment.
- **Decision.** Read the two variables in the route handler, validate the SHA as 40 lower-case hex characters, and fall back to `"unknown"`.
- **Rejected.** Generating a file at build time. It would need a build step and would describe the build, not the running deployment.
- **User impact.** `/api/version` is public. It exposes only the SHA and environment, and it is tested to exclude project and account IDs.
- **Reversible.** Yes. Delete the route and the smoke script.

## D-002 · The smoke check is read-only and strict on health

- **Decision.** `scripts/smoke-release.mjs` issues GET requests only. It requires `/api/health` to report `ok: true` on production, because the production alias runs in cloud mode.
- **Rejected.** Treating a 503 health result as a warning. A warning would let a broken database look like a healthy release.
- **Consequence.** A local smoke run against a forced-local build reports a health failure. That is the intended behaviour, and the failure is documented in `STATUS.md`.

## D-003 · No parity is claimed without captured reference evidence

- **Conflict.** The brief asks for pixel-level parity and a full screen inventory before implementation. It also says a blocked reference must not stop independently testable work, and that gaps must be recorded rather than invented.
- **Decision.** P00 records the reference as an evidence gap in `PARITY.md`. Phases that need measurements (P02 onward) must capture the reference first or record the gap again.

## D-004 · Merges use a merge commit, and CI is the gate

- **Evidence.** The repository allows merge, squash and rebase merges. `main` has no branch protection and no required reviewers.
- **Decision.** Use `gh pr merge --merge` for every phase, so each phase branch stays visible in history. Require `CI / verify` green before merging. Do not self-approve in any review UI, and do not use admin overrides.
- **Rejected.** Squash merges, which would hide each phase's commits on `main`.

## D-005 · Scope of this turn

- **Decision.** Deliver the P00 slice that is testable in one pass: release identity, the smoke check and the record files. The remaining P00 items (ownership map, machine-readable parity board, lab and learner isolation CI check, reconciliation of the four progress logs) stay open and are listed in `STATUS.md`.
- **Reason.** Each remaining item needs a decision or an external input that this turn does not have.

## D-006 · The path bonus is claimed once per learner and path, by the lesson on that path

- **Conflict.** The brief says a path pays 50 kiwis once, and that the finishing lesson must belong to the required set. Migration 0017 paid on any first completion once the caller's list was complete.
- **Evidence.** Reproduced in PGlite on 0017: an optional lesson completed after a path paid 50 again, and a caller list that was already complete paid for an off-path lesson. Both now pass on 0018.
- **Decision.** Migration 0018 requires the finishing lesson to be in the path list, requires every listed lesson to be complete, and inserts a claim row on `(user_id, path_id)` with `ON CONFLICT DO NOTHING` in the same transaction. The bonus is paid only when the insert wins.
- **Shared Welcome.** `welcome-to-finanz` is listed in every path, but its own `pathId` is `sip-path`, and the server passes the lesson's own path. So Welcome can close only the SIP path. This is the stable rule for shared lessons.
- **Curriculum revisions.** The rule reads the path list from `PATH_LESSONS` at completion time. A revised list affects only future claims. Existing claims are not recalculated.
- **Backfill.** Claims are copied from the earliest `path_completed` event per learner and path. Events are not deleted and no balance is debited. A learner paid twice before this change keeps both payments; the claim table records one.
- **Rejected.** Recomputing the bonus from history. It would debit learners for a defect they did not cause.
- **Reversible.** The claim table can be dropped and the function reverted to 0017. Kiwis already paid are not affected either way.

## D-007 · Rejected queue items are quarantined, and the queue keeps moving

- **Conflict.** A permanent rejection used to throw, so the queue retried it forever and held back every later action. The brief asks for quarantine of permanent failures and no blockage.
- **Decision.** Statuses 400, 403, 404 and 422 quarantine the one action, with the server's code, on the device. Temporary failures (network, 5xx, 409, 429) retry the same operation id, honouring `Retry-After` up to 60 s. A 401 stops the flush without retry, and the work stays on the device. The general queue now sends one action per request, so one malformed action cannot block a purchase.
- **Balance rule.** The server's balance replaces the local one only when nothing sendable remains for that owner. An optimistic reward or purchase still waiting is therefore not wiped by an earlier reply.
- **Gap.** A quarantined action's optimistic reward stays on the displayed balance until the queue drains, and it is then corrected. Nothing in the UI yet explains a quarantined item or offers recovery. That is open work.
- **Rejected.** Dropping quarantined actions. Losing learner work to a validation error would be a silent data loss.

## D-008 · Export reads every page in a stable order, and fails as a whole

- **Conflict.** The hosted API caps each response at 1,000 rows (`max_rows` in `supabase/config.toml`). The export read each table in one request, so a long history was silently truncated.
- **Decision.** Each list is read through `readAllPages`, ordered by a unique key, advancing by the rows actually returned, and stopping at the first empty page. Any failed page fails the export with a 500. A partial file is never presented as complete.
- **Rejected.** Raising `max_rows`. It would change a platform-wide setting to fix one endpoint.

## D-009 · Erase clears this device before sign-out, and reports each outcome honestly

- **Conflict.** The erase flow ran the server delete and sign-out in one block. A sign-out failure after a successful delete reported "nothing was deleted", which was false.
- **Decision.** After the server confirms (204), the device state is cleared first. Sign-out runs next. If it fails, the learner is told that the data is erased and that this browser still needs signing out, and the page stays visible. A network error during the delete says the erase could not be confirmed, because the server may have acted.
- **Gap.** This branch is not exercised in a real browser. It needs a cloud test with a failing sign-out.
