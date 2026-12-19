# Test record

Environment for every run below: macOS (Darwin 25.6.0), Node v22.23.5 (CI uses Node 22), Vitest 5.1.2, `NEXT_TELEMETRY_DISABLED=1`, `NEXT_PUBLIC_FORCE_LOCAL_MODE=true` (matches CI). Cloud behaviour is not covered by the local runs, except where a row says so.

## P01 · final local gates

| Gate                                        | Command                             | Result                                                            |
| ------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------- |
| Lint, typecheck, unit tests, contrast       | `npm run check`                     | Lint clean. Unit: 59 files, 376 tests passed. Contrast: 13 pairs. |
| Typecheck                                   | `npx tsc --noEmit`                  | Clean                                                             |
| Content integrity                           | `npm run content:check`             | 6 files, 108 tests passed                                         |
| Database (PGlite, migrations 0001–0019)     | `npm run db:test`                   | 15 files, 36 tests passed                                         |
| Production build                            | `npm run build`                     | Exit 0                                                            |
| End-to-end (Playwright, desktop and mobile) | `npm run e2e`                       | 151 passed, 25 skipped (the same deliberate skips as P00)         |
| Real Postgres 17 race checks                | `scripts/race-postgres.sh radar-pg` | All checks passed (see below)                                     |
| Leak scan, history and staged               | `scan-leaks.mjs`                    | OK                                                                |

## Cloud-mode browser checks (network-boundary double)

Run with `npm run e2e:cloud`. The app is built with cloud mode on, and the Supabase URL is `https://cloud-double.test`. Playwright answers its auth and data calls (`e2e-cloud/double.ts`), so the cloud code paths run in a real browser. **No request reaches the hosted project, and nothing is written there.** These checks prove the app's own handling of each reply. They do not prove how the hosted service behaves.

| Check                                              | What it proves                                                                                                             | Result |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------ |
| Disconnected erase                                 | A network failure during the erase keeps the device copy and says nothing was confirmed                                    | Pass   |
| Refused erase (500)                                | A server refusal keeps the device copy and says nothing was deleted                                                        | Pass   |
| Confirmed erase                                    | A 204 clears the device copy and returns the learner to `/start`                                                           | Pass   |
| Late login                                         | Queued work of an earlier learner is not sent when the session belongs to someone else                                     | Pass   |
| Positive control                                   | The same queued work is sent once the session belongs to its learner, and leaves the queue                                 | Pass   |
| Sign-out failure (unit, `erase-sign-out.test.tsx`) | When the server erases but sign-out fails, the learner is told the data is erased and that this browser is still signed in | Pass   |

Three runs of the cloud suite in a row: 5 of 5 each time.

Two defects were found and fixed while writing these checks:

- The positive control failed on a real race. Queued work flushed only when Home mounted. If the anonymous session was not ready then, nothing flushed when it arrived. The boot component now flushes once the session exists.
- The sign-out failure cannot be produced in a browser. The client library swallows storage errors during sign-out, so the test is a unit test with sign-out rejected, not a browser test.

The cloud suite runs in CI after the local suite. It rebuilds the app in cloud mode, so a local run after it needs `npm run build` first.

## Final gates for this phase

| Gate                                      | Result                                                                   |
| ----------------------------------------- | ------------------------------------------------------------------------ |
| `npm run check`                           | 60 files, 377 tests passed. Lint and typecheck clean. Contrast 13 pairs. |
| `npm run db:test`                         | 15 files, 36 tests passed                                                |
| `npm run content:check`                   | 6 files, 108 tests passed                                                |
| `npm run build` and `npm run e2e` (local) | 151 passed, 25 skipped (deliberate)                                      |
| `npm run e2e:cloud`                       | 5 passed, three runs in a row                                            |
| Real Postgres 17 race checks              | All passed                                                               |
| Leak scan, history                        | OK                                                                       |

## Real concurrency: Postgres 17 in a container

PGlite runs one connection, so it cannot test concurrency. The checks below run on `postgres:17` in a local container, with two `psql` sessions running at the same time. Session A holds its transaction open for two seconds, and session B starts half a second later.

| Check                                                                    | Expected                                                                | Observed                                                                                                                                 |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Two different lessons finish the SIP path at the same moment             | One claim, one `path_completed` event, one 50-kiwi bonus                | Session B paid 50; session A paid 0. Claims 1, events 1, balance 110, as expected                                                        |
| Two shop purchases spend the same 70 kiwis (40 and 60)                   | One purchase succeeds, the other is refused, and nothing is left behind | Session A bought `frame-gold`; session B got `insufficient_kiwis`. Balance 30, purchases `frame-gold` only                               |
| Same race with the earlier two-step purchase (ownership row, then spend) | Shows the orphan risk the migration removes                             | Session B's ownership row committed even though its spend matched zero rows. The route only avoids this if its compensating delete runs. |

`scripts/race-postgres.sh` runs the first two checks on a fresh database each time, and drops that database afterwards. It reaches Postgres only through `docker exec`, so it can only touch a container on this machine. Running the same races against a shared project needs an explicit decision, because it creates and drops a database there.

## P01 tests added, and how each was checked

| File                                                | Cases                                                                                                  | Checked against the old code?                                                                                                                                                                                    |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `supabase/tests/path-reward-once.test.ts`           | 5                                                                                                      | **Partly.** On migration 0017, the optional-lesson and forged-list cases failed (50 paid again). The normal finish passed, as it should. The claim-row and replay cases were written later and ran only on 0018. |
| `supabase/tests/path-reward-backfill.test.ts`       | 1                                                                                                      | Written against 0018 only, since there was no older behaviour to reproduce                                                                                                                                       |
| `supabase/tests/path-reward.test.ts`                | Existing test, migration list extended to 0019                                                         | Still passes                                                                                                                                                                                                     |
| `supabase/tests/shop-atomic.test.ts`                | 5 (buys and records; refuses without writing; no double charge; bad price rejected; service role only) | Written against 0019. The "service role only" case confirms the grant is revoked from `authenticated`.                                                                                                           |
| `src/lib/store/lesson-sync.test.ts`                 | +5                                                                                                     | **Yes.** All five fail on the previous module.                                                                                                                                                                   |
| `src/lib/store/sync.test.ts`                        | +4                                                                                                     | **Yes.** All four fail on the previous module.                                                                                                                                                                   |
| `src/lib/store/balance.test.ts`                     | 4 (applies a newer reply; ignores a stale reply; reloads on another tab's write; ignores other keys)   | Written against the guard and listener, which did not exist before. Not run against the old module.                                                                                                              |
| `src/components/profile/waiting-on-device.test.tsx` | 3 (empty; counts for waiting, unlinked and rejected work; discards only rejected work)                 | Written against the new section                                                                                                                                                                                  |
| `src/lib/server/paged.test.ts`                      | 5                                                                                                      | Written with the helper. The server-cap case found a real bug (advancing by page size lost rows), fixed before commit.                                                                                           |
| `e2e/waiting-on-device.spec.ts`                     | 2 (Profile shows and discards rejected work; a second tab shows a discard without reloading)           | **Yes for the two-tab test.** With the cross-tab listener disabled, it fails on desktop. With it enabled, it passes on desktop and mobile.                                                                       |

The e2e specs seed stored state directly. That is a setup shortcut, labelled in the spec. None of them claims to test first-time onboarding.

## Not yet run

- **Staging and cloud.** Nothing in P01 has run against the hosted Supabase project. That covers RLS on `path_reward_claims`, the export against real row counts, and the cloud erase path.
- **Hosted staging.** The cloud checks use a network double, not the hosted project. A run against a real staging project is still needed, and it needs a decision on which project to use.
- **Purchase route end to end.** `shop-atomic` tests the function, and the race checks run on Postgres. The HTTP route is not tested with the flag on, because the flag is off until 0019 is applied.
- Lighthouse CI (runs on the PR in CI), WebKit and Firefox.

## P00 record (retained)

### P00 local gates

| Gate                                      | Command                 | Result                                                |
| ----------------------------------------- | ----------------------- | ----------------------------------------------------- |
| Lint, typecheck, unit tests, contrast     | `npm run check`         | Unit: 53 files, 344 tests passed. Contrast: 13 pairs. |
| Content integrity                         | `npm run content:check` | 6 files, 108 tests passed                             |
| Database (PGlite)                         | `npm run db:test`       | 12 files, 25 tests passed                             |
| Production build                          | `npm run build`         | Exit 0. `/api/version` listed as dynamic (ƒ).         |
| End-to-end (Playwright, Chromium desktop) | `npm run e2e`           | 147 passed, 25 skipped                                |

### Skipped e2e tests (25 locally, all deliberate)

| Spec                                     | Count | Skip reason in source                                                                                |
| ---------------------------------------- | ----- | ---------------------------------------------------------------------------------------------------- |
| `e2e/visual.spec.ts` (10 per project)    | 20    | Baselines are generated on Linux with the Pixel 7 profile, so they never run on macOS                |
| `e2e/prod-smoke.spec.ts` (1 per project) | 2     | Runs only when `BASE_URL` is set. It writes a partner journey, so it must not run against production |
| `e2e/bundle.spec.ts`                     | 1     | Measured once, on the mobile profile                                                                 |
| `e2e/journey.spec.ts` (presenter note)   | 1     | Presenter panel is laptop-only                                                                       |
| `e2e/shop.spec.ts` (engine chart)        | 1     | Laptop layout only                                                                                   |

**Correction (P01):** the P00 record said the visual baselines had not been run. They run on Linux in CI. The P00 `main` run (49798175239) passed with 157 tests passing and 15 skipped. The 10 extra passes are the mobile visual baselines, which passed on Linux. Local macOS runs still skip them.

### P00 new tests

| File                             | Cases | What they prove                                                                                                                                                                                                   |
| -------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/release.test.ts`        | 6     | Valid SHA accepted and shortened, invalid SHA rejected, unknown when absent, environment whitelist, only three public fields returned                                                                             |
| `src/test/smoke-release.test.ts` | 8     | Match passes, mismatch fails with both short SHAs, missing version fails, prefix mismatch rejected, unknown identity handled, database down fails, malformed expected SHA rejected, non-string SHA does not throw |

### P00 local end-to-end check of the release endpoint

- Built the app, started it with `VERCEL_GIT_COMMIT_SHA=6e07743…` and `VERCEL_ENV=production`.
- `GET /api/version` returned `{"sha":"6e07743…","shortSha":"6e07743","environment":"production"}` with `Cache-Control: no-store`.
- `node scripts/smoke-release.mjs --expect-sha <wrong SHA>` exited 1 and reported the mismatch.
- A matching SHA run exited 1 only because `/api/health` returns 503 in local mode. This is expected (see `DECISIONS.md` D-002).

## P00 follow-up

- scripts/check-radar-suites.mjs checks discovery of the local lab suite and cloud-boundary isolation cases before CI builds.
- e2e-cloud/lab-isolation.spec.ts exercises both markets, scenario changes, keyboard reset isolation, navigation, reload, no provider or API calls and preservation of seeded learner storage.
- The cloud suite uses a network double. Hosted staging coverage is a separate open item.

## P01 recovery follow-up

Reproduced four failures before correction. The store suites cover stale shop and freeze replies, closed-over queue snapshots and retry loops after session changes. The cloud browser suite covers mixed device and service exports, previous offline mode and session cleanup failure. The shop handler test uses a stubbed identity with the actual SQL function in PGlite. scripts/ci-races.sh uses a network-isolated disposable Postgres 17 instance with 19 migrations.

A dropped cosmetic purchase response triggers a read-only ownership check. Browser coverage verifies one spend and a usable frame after recovery.

## P02 native shell follow-up

The model tests lock v100 palette measurements, variant ordering, isolated routes and currency handling. The browser suite covers both markets, keyboard, native dialogs, device rotation, scroll restoration, reload, focus, repeated dismissal and axe. The cloud-boundary suite rejects attempted writes, service traffic or learner storage on sample routes. Negative controls found a progress button name mismatch and a 42px device overrun after rotation at 1280 by 720.

## P02 Home performance repair

The first main run of #120 failed the Home LCP limit at 2809 ms. Three local repeat measurements gave 1292, 2565 and 2573 ms. Lighthouse identified open-book.webp as the largest element, discoverable only after hydration. The repair preloads that 2258-byte illustration on Home. With identical settings, three local runs gave 1283, 2187 and 2191 ms. The latter two still warned about script transfer at 275446 bytes versus 271360. The independent gzip check passed at 261.1 KB of 265 KB. These are lab measurements, not field performance. Report upload now explicitly includes only Lighthouse reports and assertion results in the hidden output directory. No thresholds changed.

## P03 controls

The lab tests check 98 selectable experiment controls on mobile and desktop, both version modes, a second independent ordinary tab, calendar arithmetic, conflicting combinations, reset, the full category totals and a filtered recommendation preview. The previous checkbox test now clicks the conflicting switch and verifies it remains off because the reducer rejects the choice synchronously. A check action requires a successful toggle, which would violate this assertion. The short-screen toggle was moved outside the drawer scroll area after visual inspection.

Under load the presenter QR appeared between a wheel scroll and tab activation, growing the page by 116px. Reserve the 96px row and its 20px spacing. An observer checks the empty row and compares the loaded height. Five repeat runs of both desktop checks passed.

### P04

welcome.spec.ts exercises four guest topics, retry feedback, two actions to first explanation, zero required consent steps, opt-in and erase, invalid names, keyboard submit, lab replay and axe. welcome-model.test.ts checks invalid snapshots and Unicode. Manual screen reader and exact visual comparison remain open.

### P05

learning.test.ts checks catalogue identity, shared welcome, bonus availability, path rewards, no duplicate credit, review state, fraud access with no hearts, refill timing, streaks and invalid snapshots. course.spec.ts covers the ten-lesson Italian flow, later and activation, Indian answer resume, offline completion, replay, shared paths and fraud help.

### P06

scopes.test.ts checks amount derivation, duplicates, coverage, zero areas, conflicting household choices, pending, approved, removed, declined and revoked fields. scopes.spec.ts exercises the sharing and setup journeys, reduced motion, axe and returning to personal data after leaving.

### P07

records.test.ts covers market, schema, revision ordering, pagination, transfers, duplicate payroll records, disconnect and changed estimates. connections.spec.ts covers cancellation, file errors, discard, editing, pending imports, expiry, retry, duplicate delivery, revoke, disconnect and network isolation.

### P08

wallet-model.test.ts reconciles assets, refunds, transfers, coverage, editing and monthly projection rounding. wallet.spec.ts exercises the Italian fixture and disconnect, mobile and desktop transaction editing, budget navigation, pausing and replay protection, empty balances and section restoration.

### P09

rules.test.ts covers 608 routing combinations, each card with unknown impact, catalogue counts, conflicts, currency, dates, duplicates, reversals and the €30 boundary. advice.spec.ts opens every detail, completes a representative action from each category and tests blocked routes and queue deduplication.

### P10

feed-model.test.ts checks snooze across year end, expiry, consent, duplicate delivery, access removal and quiet hours. feed.spec.ts covers optional news, source removal, test notifications, open, refresh, placement changes, undo and decline.

## Radar P11 · Kiwi

kiwi-model.test.ts checks 14 intents across markets, wrong currency, revoked access, household scope, dates, source labels, malformed history, refunds and transfers. e2e/kiwi.spec.ts covers offline recovery, search, rename, delete, clear, voice refusal, timeout, stop, lesson restoration and lab disconnection.

## Radar P12 · Personal spaces and automations

automation-model.test.ts checks 15 rules in both markets plus scheduler and parser boundaries. e2e/automations.spec.ts covers activation, pause, duplicate runs, consent, shared reads, search by command, goals, disconnection and Kiwi routing.

## Radar P13 · Bills and protection

protection-model.test.ts checks units, period bounds, freshness, annual rounding, fee reversal, policy terms and cancellation. e2e/protection.spec.ts verifies linked routes, stale answer removal, unknown deductibles, duplicate upload, edit and decline.

## Radar P14 · Debt, tax and pension

planning-model.test.ts checks 39.99%, 40% and 40.01%, deduplication, zero interest, switched terms, unknown fees, 730 cutoff and contribution costs. planning.spec.ts covers both markets, withdrawn payslip permissions and missing data.

## Radar P15 · Investi portfolio

invest-model.test.ts checks precision, fees, dates, quote and region limits, repeat confirmation and reversal, watch and broker exclusions. invest.spec.ts exercises India, broker, LATAM and US on desktop and mobile, including a network write assertion.
