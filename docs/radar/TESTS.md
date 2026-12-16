# Test record

Environment for every run below: macOS (Darwin 25.6.0), Node v22.23.5 (CI uses Node 22), Vitest 5.1.2, `NEXT_TELEMETRY_DISABLED=1`, `NEXT_PUBLIC_FORCE_LOCAL_MODE=true` (matches CI). Cloud behaviour is not covered by these runs.

## P00 local gates

| Gate                                      | Command                                         | Result                                                                                    |
| ----------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Lint, typecheck, unit tests, contrast     | `npm run check`                                 | Lint clean. Typecheck clean. Unit: 53 files, 344 tests passed. Contrast: 13 pairs passed. |
| Content integrity                         | `npm run content:check`                         | 6 files, 108 tests passed                                                                 |
| Database (PGlite)                         | `npm run db:test`                               | 12 files, 25 tests passed                                                                 |
| Leak scan, full history                   | `node scripts/scan-leaks.mjs --history`         | OK                                                                                        |
| Leak scan, staged diff                    | `node scripts/scan-leaks.mjs`                   | OK                                                                                        |
| Whitespace                                | `git diff --check`, `git diff --cached --check` | Clean                                                                                     |
| Production build                          | `npm run build`                                 | Exit 0. `/api/version` listed as dynamic (ƒ).                                             |
| End-to-end (Playwright, Chromium desktop) | `npm run e2e`                                   | 147 passed, 25 skipped                                                                    |

### Skipped e2e tests (25 in total, all deliberate)

Counted from the run log, across the `desktop` (12) and `mobile` (13) projects.

| Spec                                     | Count | Skip reason in source                                                                                |
| ---------------------------------------- | ----- | ---------------------------------------------------------------------------------------------------- |
| `e2e/visual.spec.ts` (10 per project)    | 20    | Baselines are generated on Linux with the Pixel 7 profile, so they never run on macOS                |
| `e2e/prod-smoke.spec.ts` (1 per project) | 2     | Runs only when `BASE_URL` is set. It writes a partner journey, so it must not run against production |
| `e2e/bundle.spec.ts`                     | 1     | Measured once, on the mobile profile                                                                 |
| `e2e/journey.spec.ts` (presenter note)   | 1     | Presenter panel is laptop-only                                                                       |
| `e2e/shop.spec.ts` (engine chart)        | 1     | Laptop layout only                                                                                   |

The visual baselines are the largest gap. They have not been run in this phase, so no visual regression claim is made for P00.

## P00 new tests

| File                             | Cases | What they prove                                                                                                                                                                                                   |
| -------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/release.test.ts`        | 6     | Valid SHA accepted and shortened, invalid SHA rejected, unknown when absent, environment whitelist, only three public fields returned                                                                             |
| `src/test/smoke-release.test.ts` | 8     | Match passes, mismatch fails with both short SHAs, missing version fails, prefix mismatch rejected, unknown identity handled, database down fails, malformed expected SHA rejected, non-string SHA does not throw |

## P00 local end-to-end check of the release endpoint

- Built the app, started it with `VERCEL_GIT_COMMIT_SHA=6e07743…` and `VERCEL_ENV=production`.
- `GET /api/version` returned `{"sha":"6e07743…","shortSha":"6e07743","environment":"production"}` with `Cache-Control: no-store`.
- `node scripts/smoke-release.mjs --expect-sha <wrong SHA>` exited 1 and reported the mismatch.
- A matching SHA run exited 1 only because `/api/health` returns 503 in local mode. This is expected (see `DECISIONS.md` D-002).

## Not yet run

- Lighthouse CI (`npm run lhci`), which runs in CI on the PR.
- Playwright on WebKit and Firefox, and any real first-run path with no seeded state.
- Cloud staging tests, Supabase RLS checks and the production deployment smoke check. These follow the merge.
