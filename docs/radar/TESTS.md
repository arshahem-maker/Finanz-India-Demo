# Test record

Environment for every run below: macOS (Darwin 25.6.0), Node v22.23.5 (CI uses Node 22), Vitest 5.1.2, `NEXT_TELEMETRY_DISABLED=1`, `NEXT_PUBLIC_FORCE_LOCAL_MODE=true` (matches CI). Cloud behaviour is not covered by these local runs.

## P01 · local gates (state integrity, rewards, queues, erasure)

| Gate                                      | Command                 | Result                                                                   |
| ----------------------------------------- | ----------------------- | ------------------------------------------------------------------------ |
| Lint, typecheck, unit tests, contrast     | `npm run check`         | Lint clean. Unit: 56 files, 364 tests passed. Contrast: 13 pairs passed. |
| Typecheck (export route, generics)        | `npx tsc --noEmit`      | Clean                                                                    |
| Content integrity                         | `npm run content:check` | 6 files, 108 tests passed                                                |
| Database (PGlite, migrations 0001–0018)   | `npm run db:test`       | 14 files, 31 tests passed                                                |
| Production build                          | `npm run build`         | Exit 0                                                                   |
| End-to-end (Playwright, Chromium desktop) | `npm run e2e`           | 147 passed, 25 skipped (same skips as P00)                               |
| Leak scan, history and staged             | `scan-leaks.mjs`        | OK                                                                       |

### P01 tests added, and how each was checked

| File                                          | Cases                                                                                                                                                 | Checked against the old code?                                                                                                                                                                                                       |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `supabase/tests/path-reward-once.test.ts`     | 5 (normal finish pays once; claim row recorded; replay adds nothing; optional lesson after the path pays nothing; a caller list cannot finish a path) | **Partly.** Before the fix, on migration 0017, the optional-lesson and forged-list cases failed (50 paid again). The normal finish passed, as it should. The claim-row and replay cases were added afterwards and ran only on 0018. |
| `supabase/tests/path-reward-backfill.test.ts` | 1 (history backfill keeps all events, changes no balance, one claim per path)                                                                         | Written against 0018 only, since there was no older behaviour to reproduce                                                                                                                                                          |
| `supabase/tests/path-reward.test.ts`          | Existing test, migration list extended to 0018                                                                                                        | Still passes                                                                                                                                                                                                                        |
| `src/lib/store/lesson-sync.test.ts`           | +5 (quarantine and continue; no resend of quarantined; Retry-After honoured; balance held while work waits; 401 stops without retry)                  | **Yes.** All five fail on the previous module. The five original cases pass on both.                                                                                                                                                |
| `src/lib/store/sync.test.ts`                  | +4 (quarantine and continue; temporary failure keeps the action; balance held while work waits; 401 stops)                                            | **Yes.** All four fail on the previous module.                                                                                                                                                                                      |
| `src/lib/server/paged.test.ts`                | 5 (multi-page, exact multiple, empty table, failed page, server page cap)                                                                             | Written with the helper. The cap case found a real bug (advancing by page size lost rows), fixed before commit.                                                                                                                     |

### What the database tests can and cannot prove

PGlite runs one connection, so **they do not prove concurrency**. The single-award guarantee rests on an `INSERT … ON CONFLICT DO NOTHING` on the `(user_id, path_id)` primary key inside the completion transaction, which Postgres serialises. That is an argument from the schema, not a test. Concurrency needs a staging database with two connections.

## P00 local gates (retained)

| Gate                                      | Command                 | Result                                                                                    |
| ----------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------- |
| Lint, typecheck, unit tests, contrast     | `npm run check`         | Lint clean. Typecheck clean. Unit: 53 files, 344 tests passed. Contrast: 13 pairs passed. |
| Content integrity                         | `npm run content:check` | 6 files, 108 tests passed                                                                 |
| Database (PGlite)                         | `npm run db:test`       | 12 files, 25 tests passed                                                                 |
| Production build                          | `npm run build`         | Exit 0. `/api/version` listed as dynamic (ƒ).                                             |
| End-to-end (Playwright, Chromium desktop) | `npm run e2e`           | 147 passed, 25 skipped                                                                    |

### Skipped e2e tests (25 locally, all deliberate)

Counted from the run log, across the `desktop` (12) and `mobile` (13) projects.

| Spec                                     | Count | Skip reason in source                                                                                |
| ---------------------------------------- | ----- | ---------------------------------------------------------------------------------------------------- |
| `e2e/visual.spec.ts` (10 per project)    | 20    | Baselines are generated on Linux with the Pixel 7 profile, so they never run on macOS                |
| `e2e/prod-smoke.spec.ts` (1 per project) | 2     | Runs only when `BASE_URL` is set. It writes a partner journey, so it must not run against production |
| `e2e/bundle.spec.ts`                     | 1     | Measured once, on the mobile profile                                                                 |
| `e2e/journey.spec.ts` (presenter note)   | 1     | Presenter panel is laptop-only                                                                       |
| `e2e/shop.spec.ts` (engine chart)        | 1     | Laptop layout only                                                                                   |

**Correction (P01):** the P00 record said the visual baselines had not been run. They run on Linux in CI. The P00 `main` run (49798175239) passed with 157 tests passing and 15 skipped. The 10 extra passes are the mobile visual baselines, which passed on Linux. Local macOS runs still skip them.

## P00 new tests (retained)

| File                             | Cases | What they prove                                                                                                                                                                                                   |
| -------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/release.test.ts`        | 6     | Valid SHA accepted and shortened, invalid SHA rejected, unknown when absent, environment whitelist, only three public fields returned                                                                             |
| `src/test/smoke-release.test.ts` | 8     | Match passes, mismatch fails with both short SHAs, missing version fails, prefix mismatch rejected, unknown identity handled, database down fails, malformed expected SHA rejected, non-string SHA does not throw |

## P00 local end-to-end check of the release endpoint (retained)

- Built the app, started it with `VERCEL_GIT_COMMIT_SHA=6e07743…` and `VERCEL_ENV=production`.
- `GET /api/version` returned `{"sha":"6e07743…","shortSha":"6e07743","environment":"production"}` with `Cache-Control: no-store`.
- `node scripts/smoke-release.mjs --expect-sha <wrong SHA>` exited 1 and reported the mismatch.
- A matching SHA run exited 1 only because `/api/health` returns 503 in local mode. This is expected (see `DECISIONS.md` D-002).

## Not yet run

- **Cloud and staging:** nothing in P01 has run against a real Supabase project. The two-session concurrency claim, RLS on `path_reward_claims`, and the export against real row counts are unproven.
- **Browser flows for P01's exit list:** two tabs with a stale acknowledgement, disconnected erase, failed session cleanup in a real browser, late login, and the purchase race. None has an automated browser test yet.
- Lighthouse CI (runs on the PR in CI), WebKit and Firefox.
