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
