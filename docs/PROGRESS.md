> Historical snapshot. Use the [current Radar release index](../PROGRESS.md) for phase status, deployment and open work.

# Progress log

Repo: https://github.com/arshahem-maker/Finanz-India-Demo
Production URL: https://finanz-india-demo.vercel.app (placeholder page; health at /api/health)

| Phase                                                            | Status                                                                                                       | Branch / PR                                   |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| 0 · Preflight and scaffold                                       | Done, merged (#1)                                                                                            | `phase-0-scaffold`                            |
| 1 · Backend foundation                                           | Done, merged (#2)                                                                                            | `phase-1-backend`                             |
| 2 · Design system and shell                                      | Done, merged (#4)                                                                                            | `phase-2-design-system`                       |
| 3 · Onboarding, Home, store and sync                             | Done, merged (#5, #6)                                                                                        | `phase-3-onboarding-home`                     |
| 4 · Lesson engine and showcase lesson                            | Done, merged (#10, #11)                                                                                      | `phase-4-lessons`                             |
| 5 · Offer, handoff, partner sim, postback, done                  | Done, merged (#12–#21). Engine acceptance moved to Phase 7                                                   | `phase-5-journey-spec` and follow-ups         |
| 6 · All content, Tools, Ask, Profile and Privacy                 | Mostly done. Open: Gemini layer, Profile edits and streak/badges, kiwi shop, cloud check of export and erase | PRs #13–#27                                   |
| 7 · Finanz Engine India console                                  | Not started                                                                                                  |                                               |
| 8 · Polish                                                       | Done, merged (#31–#34). Full editorial copy read still to do                                                 | `feat/pwa-about-security`, `perf/home-bundle` |
| 9 · Hardening and handover                                       | Not started                                                                                                  |                                               |
| 10 · Bonus (optional)                                            | Not started                                                                                                  |                                               |
| Radar v100 · P00 baseline and release identity (merged, partial) | Merged #109 (`6d26229`), production verified                                                                 | see `docs/radar/STATUS.md`                    |
| Radar v100 · P01 state integrity                                 | Released (#110, #111). Migrations 0018 and 0019 applied to production. Hosted staging run open.              | see `docs/radar/STATUS.md`                    |

## Phase 0 · Preflight and scaffold

Done:

- Verified current package versions with `npm view`. Next 16.5.1 is the latest, and React 19.3.1 and Tailwind 4.3.x are current.
- Scaffolded Next.js 16.5.1 (App Router, TypeScript, Tailwind v4, ESLint, `src/` layout, `@/*` alias) and copied it into the repo root.
- Installed the runtime and dev dependencies from MASTER_PROMPT Phase 0. Added `shadcn` as a devDependency.
- Ran `shadcn init` and added the 14 primitives: button, sheet, dialog, switch, slider, tabs, tooltip, progress, skeleton, sonner, input, label, toggle-group, scroll-area.
- Wrote `scripts/scan-leaks.mjs` (staged and `--history` modes) with a unit test: it flags a fake 40-character `sb_secret_` value and passes on MASTER_PROMPT.md and `.env.example`.
- Wrote `.gitignore` (env files ignored except `.env.example`), `.env.example`, `CLAUDE.md`, `docs/TOOLING.md`, `docs/DECISIONS.md`, `.prettierrc.json`, `vitest.config.mts`, `playwright.config.ts`, `.github/workflows/ci.yml`.
- npm scripts: `dev build start lint typecheck test check content:check db:test scan:leaks e2e format format:check`.

Gate results (local):

- `npm run check`: lint, typecheck and 4 unit tests pass.
- `npm run build` (NEXT_PUBLIC_FORCE_LOCAL_MODE=true): passes with no warnings.
- `npm run e2e`: passes with no specs yet.
- `node scripts/scan-leaks.mjs --history`: OK.

Known gaps carried forward:

- The shadcn default tokens and Geist fonts are placeholders until Phase 2.
- `cacheComponents` needs re-verification in Phase 1 (ADR-006).
- The Supabase and Vercel logins were already active on this machine, so no USER ACTION was needed in Phase 1.

## Phase 1 · Backend foundation

Done:

- Supabase project `finanz-india` (ref `ssjxjsuzvchqgtaxkrmi`, `ap-south-1`, `ACTIVE_HEALTHY`). Anonymous sign-ins are on, and the auth config was pushed with `supabase config push`.
- Migrations `0001_init`, `0002_engine_functions`, `0003_seed_demo_partners` copied from the spec. Card partner renamed to Tulsi Bank (ADR-016). `0004_harden_trigger_grants` added after the advisors (ADR-013). All four are applied to the hosted database.
- Typed schema generated into `src/lib/supabase/database.types.ts`.
- Supabase clients: browser, server (cookie session), and admin (`server-only`, secret key). Session refresh in `src/proxy.ts` (Next 16 proxy, `getClaims()`). Single-flight anonymous sign-in in the browser.
- Routes: `GET /api/health` (database ping, 503 when down) and `GET /api/cron/keepalive` (bearer check, ping, anonymous cleanup). `vercel.json` schedules the keep-alive at 05:17 UTC daily.
- Placeholder brand page at `/` that starts an anonymous session on load.
- Vercel project `finanz-india-demo` linked to GitHub. Environment variables set for production, preview and development.

Gate results (local and live):

- `npm run check`: lint, typecheck and 19 unit tests (scanner, cron auth, and the 12 database checks) pass.
- `npm run db:test`: 12 of 12 pass on PGlite, including the 0004 hardening step.
- `npm run build`: passes. `/` is static, the API routes are on demand, and the proxy is registered.
- Live `GET /api/health` on the built app: `{"ok":true,"db":"up","mode":"cloud"}`.
- Live RLS script: anonymous sign-in works, the signup trigger creates the rows with 5 hearts, a user cannot read another user's profile, clients cannot read `events`, and anon reads the 3 partners. All 8 checks pass.
- Advisors (security): no ERROR. Accepted WARN/INFO items are listed in ADR-014.

Production checks passed: `curl -sI` returns HTTP/2 200 with no login redirect; `/api/health` returns db up in cloud mode; `/api/cron/keepalive` returns 401 without the bearer token and 200 with it; a browser visiting production gets an anonymous Supabase session, and its profile and stats rows exist (5 hearts). The test user was removed afterwards.

## Phase 2 · Design system and shell

Done:

- Finanz tokens (§7.1) in `globals.css`. Shadcn semantic variables are mapped to the palette. Light surfaces by default, and the palette has no dark variant.
- Fonts: Passion One (400, 700, 900) and Inter via `next/font`, with `display: swap`. Theme colour `#17380e`.
- Logo: the downloaded `finanz-logo-white.svg` and a derived deep-green variant. The wordmark falls back to text if the image fails.
- Brand components: LimeButton (press scale 0.97), StatPill, SectionTag, Glass, AuroraBackground (static under reduced motion), Wordmark.
- Motion: NumberTicker (roll-up, instant under reduced motion), ConfettiBurst (skipped under reduced motion), haptic guard.
- Illustrations: 14 original flat SVGs in the brand palette (§7.4), in one module.
- Presenter shell (§7.6): 390×844 device frame on laptops, seven-step panel with live data-mode badge, QR of the current URL, engine link, reset with confirmation. Keys 1–7, E, R. `?capture=1` hides the chrome on a forest background.
- App chrome: top pills (hearts and kiwis, placeholder counts until Phase 3) and five-item bottom nav with a shared-layout lime pill.
- On-brand 404 and error pages. Dev-only `/dev/kitchen-sink`, which returns 404 in production.
- `npm run contrast:check` checks 13 foreground/background pairs against WCAG AA and runs inside `npm run check`.

Gate results (local):

- `npm run check` passes (lint, typecheck, 19 unit tests, contrast). One lint warning: the logo `<img>`, which is intentional for an SVG.
- `npm run build` passes. `/dev/kitchen-sink` is static and returns 404 in production.
- Screenshots checked: presenter at 1440×900, kitchen sink with every component state, and mobile at 390×844 (full-screen). Zero console errors.

Not verified yet:

- Reduced motion is implemented in CSS and in the motion hooks. I did not run an emulated reduced-motion pass.
- Lighthouse and axe are part of Phase 8.

## Phase 3 · Onboarding, Home, store and sync

Done:

- Pure logic with unit tests: IST dates and payday countdown (including month and year rollover and clamping), en-IN money and lakh/crore words, personalisation rules (goal to path, student and income gates for card offers), and the readiness score (50/30/20 weighting).
- Local-first store (Zustand with persist, key `finanz-india-v1`). Hydration gate so screens never flash stale state.
- Sync queue: waits for the anonymous session, posts batched actions to `/api/sync`, retries with backoff (2s, 4s, 8s, capped at 30s), and falls back to local mode after two failures, with a visible banner.
- `POST /api/sync`: zod-validated, user id taken from the verified session (never the body), welcome kiwis awarded once on first onboarding, and the server returns authoritative kiwis and hearts.
- `/start`: welcome with the 18+ gate, three questions that auto-advance after 250 ms, and the plan reveal with optional name. Returning users skip to `/home`.
- `/home`: greeting by IST hour, story bubbles (placeholders until Phase 6), journey card, payday countdown (or a payday prompt), readiness meter, and a flip-to-fact myth card.
- Root `/` redirects to `/home` or `/start`. The anonymous session boot moved into the root layout.
- e2e: `journey-onboarding.spec.ts` passes on mobile and desktop (local demo mode). It covers onboarding to Home and progress surviving a reload.

Known gaps:

- Lesson routes (`/lesson/...`) and the payday splitter (`/tools`) are Phase 4 and Phase 6. The plan reveal and the journey card link there, so those links are dead until then.
- Readiness reads zero until lesson progress exists (Phase 4).
- Cloud sync is verified against production after merge (see the follow-up notes).

Cloud verification (production, after merge):

- A fresh browser onboarded in 3.7 s, from the welcome screen to Home (budget is 20 s).
- The browser still held a session for a user removed earlier. The 401 triggered the recovery from ADR-019, and the queue drained with cloud mode and 20 welcome kiwis.
- The database row matches the answers: first job, first SIP, ₹25k–50k, adult, onboarded, 20 kiwis, 5 hearts.
- Phase 3 is complete.

## Phase 5 · Offer, handoff, partner sim, postback, done (in review)

Done (branch `phase-5-journey-spec`, PR pending merge):

- Route folders had literal backslashes in their names. Renamed to real dynamic segments. The build is green.
- `POST /api/partner/postback` verifies an HMAC-SHA256 signature (`PARTNER_WEBHOOK_SECRET`), enforces the 5-minute window, checks the lead's partner, applies `canTransition`, and writes a `lead_events` row. Repeats are no-ops.
- `POST /api/simulator/partner-event` is the simulated partner. It checks the caller owns the lead, signs server-side and forwards to the postback. The browser never holds the secret.
- `GET /api/leads/[ref]` returns the owner's lead and its timeline. Unknown or foreign refs get 404.
- Lead creation writes the `created` event as well as `handed_off`.
- Local demo mode keeps the same lead flow on the device (`src/lib/lead-client.ts`, `leads` in the store), with the same transition rules.
- Offers and partners come from one catalogue, `src/content/offers.ts`, matching the DB seed ids.
- Partner KYC and the done screen read real state. The done timeline comes from the lead's events and shows pending stages honestly. Unknown refs say so.
- Fixed a root bug: Next 16 `params` is a Promise. The client pages now use `use(params)`. Without this, the offer, handoff and partner steps received `undefined` ids.
- Compliance: no pre-ticked optional consent, the fund name removed from partner copy, the "check your email" claim removed (no email is sent).
- Accessibility: consent checkbox wrapped in its label, OTP field has an accessible name.
- Refs use Crockford base32 with `crypto.getRandomValues` (ADR-027).
- The e2e journey was rewritten against the real screens and copy. It seeds an onboarded device, so it starts at the offer.

Gate results (local, before merge):

- `npm run check`: lint, typecheck, 73 unit tests, contrast pass.
- `npm run build` (local demo flag): passes.
- `npx playwright test`: 18 of 18 pass (journey 7 × 2 viewports, onboarding, lesson-hearts).

Not yet verified:

- (Cloud-mode checked locally; see below.) Cloud-mode lead flow: verified locally against the real Supabase project with `e2e/prod-smoke.spec.ts` (consent, lead, signed postback, timeline from the database). Production run after this deploy is still to do.
- Calendar `.ics` opened in a calendar app.

Known gaps (logged in DECISIONS.md):

- Unknown offers render the on-brand 404 page with HTTP 200 (ADR-026).
- The qualification score sent with a lead is `0` until readiness is computed (`TODO(readiness)` in `lead-client.ts`).

After merge: send the production URL with a 5-line status (Phase 5 checkpoint).

Cloud-mode fixes found by the smoke test (branch `fix/cloud-lead-writes`):

- Consent and lead rows were written through a client that carried the user's session, so RLS refused them. Writes now use an admin client after the session check, as the spec requires.
- Cloud calls now wait for the anonymous session, so a handoff that starts during boot does not fail with "Unauthenticated".

Earlier-phase items closed (branch `feat/offer-eligibility`):

- Offers unlock only when their path is complete. The client gate and the server check both apply (ADR-029).
- Lead qualification is computed from real progress (readiness, path score, lessons done). The checklist is excluded until it is tracked.
- Cloud smoke test completes the SIP path through the lesson API before the handoff.
- Stale local branch `phase-5-offer-consent` deleted. Its commit is recoverable, and its files are on `main` via PR #12.

Production smoke (cloud, live URL): passes on `main` after PR #20 (37 s, with cold starts). Phase 5 journey complete. The one open acceptance item is `/engine` rendering live data, which belongs to Phase 7.

Profile and privacy (branch `feat/profile-privacy`):

- `/profile` shows lessons, kiwis and hearts from this device, and links to privacy.
- `/profile/privacy` downloads a JSON copy of the data and erases it. Erasing requires typing DELETE. Local mode works fully.
- Cloud routes: `GET /api/me/export` (JSON attachment) and `POST /api/me/delete` (requires `{"confirm":"DELETE"}`, returns 204, and deletes the auth user so the cascade removes every row).
- Cloud routes are not yet verified against the database. Supabase rate-limited anonymous sign-ups from this IP after repeated test runs. Verify export and erase on a fresh session once the limit resets, then delete the test user.

Finanz AI (branch `feat/ask-retrieval`):

- Retrieval answers run in the browser from the lessons and glossary, with MiniSearch. They work in both modes and need no server call.
- Each answer ends with the education-only disclaimer and passes the compliance check. If a snippet breaks the rules, the answer falls back to a neutral pointer.
- Open: the optional Gemini layer and `POST /api/ask` (system instruction, post-filter, and the 20-questions-per-IST-day limit in `ai_usage`). Retrieval is the fallback for all of them.
- Open: the floating Ask button inside lessons.

## Status review (this session)

Re-read against MASTER_PROMPT and the git history on the date of this review.

- Phase 5 is complete except the `/engine` acceptance item, which belongs to Phase 7.
- Phase 6 has: all lesson content in §9.2 (16 lessons, a bonus, four stories), the glossary, the `/learn` map, the interactive cards the spec names (sliders for fee drag, minimum-due payoff, CTC split, emergency months; the splitter card), the four tools, Finanz AI retrieval, and Profile and Privacy with export and erase in local mode.
- Phase 6 still open: the Gemini layer and `POST /api/ask` with its rate limit; the floating Ask button in lessons; Profile edits (name, stage, goal, income), streak and badges; the kiwi shop (a cut line in §17); cloud verification of export and erase. Sign-up from this machine was rate-limited by repeated probes, so that check waits for the limit to reset.
- Phases 7, 8 and 9 have not started.
- Known gaps: ADR-026 (unknown offers return 200), and the SIP chart in the tools is two bars, not the area chart in §8.9.

Phase 6 leftovers (branch `feat/ask-gemini`):

- Cloud export and erase verified against the database on a fresh session: export 200 with every table, erase without confirmation 400, erase with it 204, export after erase 401.
- `POST /api/ask`: retrieval first. The optional Gemini layer replaces it only when `GEMINI_API_KEY` and `GEMINI_MODEL` are set, the user is signed in, under 20 questions per IST day (`ai_usage`), and the reply passes the compliance check. Otherwise the retrieval answer is returned with no error. Gemini is not exercised live because no key is set; its logic is unit-tested with a stubbed network.
- The floating "Ask Finanz AI" button in lessons opens `/ask` with the lesson topic pre-filled.
- Retrieval ranks a glossary term named in the question first ("What is a SIP?" returns the SIP definition).
- Profile: name, stage, goal and income band are editable (`PATCH /api/profile` in cloud, on-device in local mode). Income is labelled as never shared with a partner.
- Streak: tracked on-device with the same rule as the server, and returned from the completion route. Best streak shown.
- Badges: five, derived from progress, streak and the saved split (pure, tested).
- Not done: the kiwi shop (a cut line in §17, so it waits). The profile cloud route is written but not yet verified against the database; sign-up was rate-limited again at the time.

Phase 7 · Finanz Engine console (branch `feat/engine-console`):

- `/engine` is live: KPI tiles (learners, lessons, accuracy, qualified, opened, activated, est. partner revenue in ₹ and €), the funnel with step conversions, audience breakdowns, the leads table (reference codes only, IST times), and an assumptions drawer with editable CPA and FX.
- The synthetic cohort is seeded and deterministic (2,000 learners, the spec's stage shares and funnel rates). A toggle includes or removes it.
- Cloud: `GET /api/engine/overview` calls `engine_overview(30)` and was checked against the database. Local demo mode builds the same shape from the leads on this device, so a journey lead shows up in the table at once.
- The console polls every five seconds while the tab is visible. A failed poll says so, and the cohort still shows.
- The Phase 5 acceptance item ("`/engine` renders live data") is now met.
- Not yet done: a separate `e2e/engine.spec.ts` (the console tests are in `journey.spec.ts`), and the console's daily chart.

Phase 8 · Polish (branch `feat/pwa-about-security`):

- Designer notes from §12 in presenter mode: the active step's notes show under the step list.
- `/about`: the strategy in one scroll. Every statistic comes from the facts register, the assumptions are labelled, and it ends with the spec's credit line.
- PWA: `manifest.webmanifest` (name, theme `#17380e`, standalone, start `/home`), icons 192, 512 and a maskable 512 generated from the logo with `scripts/make-icons.mjs`.
- Social card: `opengraph-image` (dark aurora, wordmark, tagline, phone silhouette).
- Security headers in `next.config.ts`: `nosniff`, strict referrer, permissions policy, `SAMEORIGIN` framing, and a CSP that allows Supabase only.
- Accessibility: `e2e/a11y.spec.ts` runs axe (WCAG 2.0/2.1 A and AA) on 15 screens and fails on serious or critical issues. Fixed: lime-600 buttons and text (white on lime-600 fell below 4.5:1, so the buttons now use the brand pairing of forest text on lime), a keyboard-reachable engine table, and a named lesson progress bar. Result: all screens pass.
- Open: the Lighthouse run on production (mobile, `/home` and `/start`, target 90 in each category), the copy proofread, and the axe run on the presenter panel at 1440×900.

Lighthouse, mobile, `/home` (branch `perf/home-lcp`), measured locally against the production build with an onboarded profile and Lighthouse's default throttling:

- Before: performance 71, accessibility 100, best practices 96, SEO 100. Largest Contentful Paint 4.6 s, total blocking time 520 ms.
- After: performance 85, accessibility 100, best practices 96, SEO 100. LCP 4.4 s, total blocking time 50 ms.
- The target (≥ 90 in each category) is not yet met for performance. What changed: the home placeholder carries a static heading in the server HTML, and the QR library loads only when the laptop panel needs it.
- What is left: the framework and hydration cost on a simulated mid-range phone (the largest shared chunk is about 230 KB, mostly React and the Next runtime; script evaluation is about 500 ms). Next options: render the home's static structure on the server and hydrate only the personal numbers, and split the shared layout so the presenter code does not load on phones.
- `/start` measured 95 performance, 100 accessibility, 96 best practices, 100 SEO.

Lighthouse, mobile, `/home`, after PR for `perf/home-bundle` (measured locally, production build, onboarded profile, default throttling): performance 100, accessibility 100, best practices 96, SEO 100. Largest Contentful Paint 0.9 s, total blocking time 30 ms, cumulative layout shift 0.036.

What changed: the home screen's first render (before the device copy loads) now shows its main heading from the server HTML at the page's primary size, so the first content is visible at once. The personal cards still fill in after hydration, with no personal data in the server HTML. Before this, the largest element was a small card heading that only appeared after hydration. Best practices (96) is above the target.

Phase 8 status: the Lighthouse targets are met on `/home` (100, 100, 96, 100) and on `/start` (95, 100, 96, 100 when measured). The axe suite covers 15 screens on mobile and desktop, and the presenter panel is covered by the desktop runs. The copy was checked for banned compliance phrases; a full editorial proofread of every screen is not done and should happen before the case is submitted.

Phase 9 · Hardening and handover (branch `docs/phase-9-final`):

- History secret scan: clean. Supabase advisors: no ERROR-level findings (ADR-031). Write routes capped per visitor (ADR-030). Production dependencies: 0 known vulnerabilities.
- Security review recorded (ADR-032). Production CSP drops `unsafe-eval`; a journey test fails on any CSP violation.
- README and two-minute demo script written and checked against the config.
- Deck kit: `npm run export:deck` writes seven journey screenshots, the engine screenshot and the QR code (pointing at the public site). Regenerated from the current code.
- Walkthrough video: `npm run` script `scripts/record-walkthrough.mjs` writes `exports/deck/walkthrough.webm` (about 4 MB). ffmpeg is not installed, so no MP4 conversion; the video is git-ignored.
- Independent review: first FAIL, fixed in two rounds (PRs #41, #42). Re-review: see the final report.
- Final production smoke test passes.
- Open: the copy was checked for banned phrases but not read in full for editorial quality; the kiwi shop (a cut line) is not built; the profile route's cloud write is not yet verified; Gemini is wired but not exercised live (no key); unknown offers return HTTP 200 (ADR-026).

## Pending-items close-out (branch `feat/practice-to-refill`)

Done in this pass:

- **Practice to refill** (MASTER_PROMPT §8.3). The out-of-hearts screen now offers it, and it was missing before. `/practice` asks up to three questions from finished lessons; each right answer gives one heart, capped at five. Server check: `POST /api/hearts/practice` (answers checked against the lesson content, lesson must be completed). Local mode does the same on the device. Unit tests: `src/lib/practice.test.ts`. E2e: `e2e/practice.spec.ts`. ADR-033.
- **Lockout copy** now says when the next heart returns. The 30-minute rule is unchanged.
- **Demo script** has the lockout note (step 4 of 0:15, with the practice line).
- **Kiwi shop** deferred as the third cut line in §17, logged in ADR-034.
- Gates: `npm run check` 202 unit tests, contrast 13 pairs; `npm run e2e` 106 passed, 4 skipped (the production smoke test is gated on `BASE_URL`); leak scan OK.

Still open (not started or not verifiable here):

- Independent re-review after this change. It runs against the production URL once this merge is deployed; the result goes in the final report.
- Editorial copy proofread of every screen (Indian English). Banned-phrase checks pass; the full read is not done.
- Cloud check of `PATCH /api/profile` (anonymous sign-up is rate-limited from this IP) and cloud `POST /api/hearts/practice`. Both are type-checked and unit-tested, not run live.
- Gemini layer: wired, not exercised (no `GEMINI_API_KEY`).
- ADR-026: unknown offers return HTTP 200.
- Engine daily chart (cut line 7, optional).
- Phase 10 bonus: not started. §17 allows it only after every acceptance list is green, and the review above is still open.

## Independent review, round 4 (after PR #46)

The first-visitor review (mobile 390×844 and desktop 1440×900) returned three blocking items. Each was checked against the source before any change:

- Fixed: an unverified "500,000+ investors" claim on `/start`. It was not in the facts register. Removed.
- Fixed: the done screen read "Account Activated / Your first SIP is now running" with no demo label. It now says "Demo account activated" and that the step is simulated.
- Fixed: Ask quoted a wrong quiz option as a lesson fact. Wrong options are no longer indexed (`src/lib/ask.ts`).
- Fixed: copy repeated "(₹85,462 (₹85,462))" in the gap illustration. The words now show only at a lakh or more.
- Fixed: a lesson with no quiz showed "0% correct answers". It now shows "Done · lesson finished".
- Not a defect: the age checkbox starts unticked (`INITIAL.isAdult = false`). The reviewer's browser kept a previous session, so the "pre-ticked" state came from stored data.
- Not a defect: the engine's per-lead table has reference codes only, which is what §8.12 specifies. Designer notes appear only in presenter mode, which the spec requires.

Re-ran after the fixes: `npm run check` (202 unit tests), e2e 106 passed and 4 skipped, and the affected journey and practice specs. A fresh reviewer has not re-checked the deployed fix.

## Final status (after review rounds 4 and 5)

Done and merged: practice to refill (#46); review round 4 fixes (#47); unknown offers return a real 404 through the proxy, ADR-026 closed (#48); editorial copy proofread and round 5 wording (#49). Production smoke passes on cloud sign-in, lead creation, signed postback and an authenticated profile update (`e2e/prod-smoke.spec.ts`).

Not done, and why:

- Gemini layer: wired, not exercised. No `GEMINI_API_KEY` on this project.
- Kiwi shop: deferred as the third cut line (ADR-034).
- Engine daily chart: optional cut line 7, not built.
- Phase 10 bonus (promo film, "listen" button, README diagram): not started. §17 allows it only after every acceptance list is green, and that is not yet the case for the re-review.
- Fresh re-review: round 5 found wording and consent-display issues. The wording is fixed. The consent behaviour is a product decision: the spec lets a learner continue with nothing shared, but the engine shows "Consent ✗" on leads that were handed off. Needs a decision.
- Engine raw enums (`first_job`, `25k_50k`) on the console are not yet mapped to labels.
- Locked offer: "Compare offer" stays disabled until the learning path is complete, so equal weight applies only once the offer unlocks.

## Final build-out (after review round 8)

- Done: Ask refuses fund picks and returns; the euro figure uses the live ECB rate (#55); Finanz AI runs on retrieval with no key (ADR-035); the consent tick, IST times and unsourced figures were fixed (#52, #57); the facts register was checked against SEBI, NSE and AMFI and one fact corrected (#58).
- Done: migration 0005 applied to the live project after approval; kiwi shop with saffron and teal themes and gold and leaf frames; the engine's leads-per-day chart; the render-once fix found in CI (#59, ADR-036).
- Done: promo film, 39 seconds, in `video/` and rendered to `exports/deck/promo.mp4` (ADR-037).
- Not done, by decision: a keyless generated Finanz AI (Gemini needs a key; ADR-035); the optional extras in the spec's cut lines.

## Learning writes and engine safety (13 Dec 2026)

- Migrations 0006 to 0016 applied to the live project after explicit approval. Advisors: no ERROR findings; the new operation tables are service-role only (INFO).
- Application writes for lessons, practice, onboarding, demo referrals and exercises go through the atomic server functions, with idempotent operation ids.
- Engine console reads only suppressed aggregates. The daily series is withheld from the observed view and shown in the simulated cohort view.
- Gates: `npm run check` 252 unit tests (also under CI's local-mode env), `npm run db:test` 24, `npm run content:check` 79, production build, CI e2e green, production smoke test green (cloud lead and signed postback).
- Pull request #67 merged with a merge commit.
- Open: the full browser suite on production-style data, and the editorial and repair items still marked partial in docs/IMPLEMENTATION_PROGRESS.md.

## Things to do later

- **Gemini key.** No longer needed for the demo. The five suggestion questions use reviewed answers (ADR-041), and every other question uses retrieval. If free-form generation is ever wanted, the researched options are in ADR-041; the lowest-friction one is Vercel AI Gateway with the deployment's OIDC token and a written budget.
- **NSE active-client count (F-08), closed.** F-08 now states only the primary-sourced demat total. The 19.3% active ratio was removed (option 2).
- ~~NSE active-client count (F-08).~~ The 23.8 crore total is checked against NSDL and CDSL. The active count is still from Business Today citing 360 ONE Capital Research. Searched without success: NSE's registered client accounts page (it counts client codes, not active clients), the September 2026 Market Pulse (active cash-segment investors, a different measure), and Angel One's August 2026 business update and Q2 filing. If Angel One's next investor presentation states its NSE active clients and market share for August, dividing one by the other gives the NSE total from a filing.
- **Editorial read by a person.** The automated review is done and its open decisions are in docs/EDITORIAL_REVIEW.md.
- **Screen readers and real phones.** Proxies are done: an axe scan (docs/ACCESSIBILITY_SCAN.md), the accessibility tree check, and the full e2e suite in WebKit with iPhone and Safari profiles. A manual pass with VoiceOver on a real iPhone and TalkBack on Android is still needed.
- **Partner contract (repair 18).** Needs a partner. The checklist for that negotiation is docs/PARTNER_READINESS.md.

## Batch 5 verification (MASTER_PROMPT, 13 December 2026)

Automated, on this branch in local demo mode:

- `npm run check`: 275 unit tests, lint, typecheck, contrast. Passed.
- `npm run content:check`: 79 tests. Passed.
- `npm run db:test`: 24 PGlite tests. Passed.
- `npm run build`: passed.
- `CI=1 npm run e2e` with 2 workers: 112 passed, 4 skipped (the production smoke test, which is gated on a live URL), exit 0.

Browser, production build on a local port, emulated viewports:

- 320, 360, 390, 430 and 1440 pixels: no horizontal overflow on the start page; 390 on the preview and splitter; 1440 on the Engine.
- Touch targets: the "Try the two-minute demo" link and the "Why?" button were under 44 pixels high at 320. Both now have a 44-pixel minimum height (fix in this PR). The "Why?" button is 37 pixels wide, its label width; it meets WCAG 2.2's 24-pixel minimum.
- Console: one error on each page, a 503 from /api/health. This is expected in demo mode, where the database is intentionally absent.

Not checked, and not claimed:

- Reduced motion, slow-connection loading, 200 percent zoom in a real browser (the 320-pixel reflow check stands in for it), real devices and screen readers. These need a person with the device.

## Remaining items, attempted again (13 December 2026)

- NSE active-client count for August 2026: still not found in a primary source. The NSE site is reachable from the browser now. Its registered client accounts page gives unique client codes by state, a different measure from active clients, so it does not replace the active count. The September 2026 Market Pulse gives active investors in the cash segment (1.256 crore), which is also a different measure. The 19.3% ratio stays on a secondary report.
- Accessibility: an automated WCAG 2.2 AA scan is now repeatable (scripts/a11y-scan.mjs). It found no serious or critical violations on 11 screens at two widths. A manual screen-reader pass is still needed.
- Not attempted, and not possible from this environment: the editorial read by a person, the partner contract, the Gemini key, and a real-device test.

## Workarounds round (13 December 2026)

- WebKit run (iPhone 13 and Desktop Safari profiles): the full e2e suite found one real defect. On mobile WebKit, typing into Finanz AI before the page hydrated was lost, so Send did nothing. The input, Send and the suggestion chips now stay disabled until hydration. After the fix: WebKit 111 passed and 4 skipped; Chromium 112 passed and 4 skipped. The long five-lesson test is marked slow; it passed 4 of 4 in WebKit with retries off.
- Accessibility tree check on start, preview, offer, handoff and splitter: no unnamed controls, sensible heading order, and the presenter notes are hidden from screen readers on phones.
- Gemini workaround: reviewed answers for the five suggestion questions (ADR-041).
- Partner readiness checklist written (docs/PARTNER_READINESS.md).

## v2 fidelity rebuild

- Phase 0 (reference pack, Delta Register, fidelity board tool): in progress on `rebuild/p0-reference`. Reference images captured, including the live Finanz Engine lesson (8 steps). The "before" shots of our build need a running app and are the next step. See ADR-042.
- Phase 1 (tokens, fonts, emoji): merged in PR #91.
- Phase 2 (component library): in progress on `rebuild/p2-components`. 24 `fz` components, gallery at `/dev/kitchen-sink/fz` (ADR-043), axe spec passes on both device projects. Visual review against references 02, 05, 06 and 07 is still to do.
- Phase 3 (shell and routes): in progress on `rebuild/p3-shell`. Routes moved, 308 redirects in place (ADR-044), five-tab bar, Profile behind the avatar, shop at `/shop`. News and Kiwi Party are stubs.
- Phase 4 (splash, onboarding, Home): in progress on `rebuild/p4-onboarding-home`. Eight-step onboarding, truthful splash, rebuilt Home, payday moved to Profile (ADR-045, D13–D16). Fidelity captures in `docs/fidelity/ours/`. Formal ≥9 scores need the reviewer pass; not claimed here.
- Phase 5 (lesson engine), part 1: in progress on `rebuild/p5-lessons`. Lesson 1 `welcome-to-finanz` with computed charts (`src/lib/lesson1.ts`, tested to the rupee), four new card types, Finanz lesson header and floating AI button (ADR-046). Still to do: re-type the 16 lessons, restyle quiz, results, streak and out-of-hearts, dark intro.
- Phase 5 part 2 (16 lessons retyped, quiz, results, out-of-hearts, dark intro): in progress on `rebuild/p5-lessons-retype`. ADR-047. Fidelity scores for lesson screens not yet run.
- Phase 6a (Academy and Finanz AI): in progress on `rebuild/p6a-academy-ai`. ADR-048. News, shop, profile and Kiwi Party are next (6b).
- Phase 6b (News, Kiwi Party, Shop, Profile): in progress on `rebuild/p6b-news-shop-profile-party`. ADR-049 (D19–D22). Three news explainers, not six, from registered facts only.
- Phase 6 complete except the reviewer pass (self-scores only; see docs/fidelity/scores.md).
- Phase 7 (partner journey): in progress on `rebuild/p7-partner`. Offer, consent, partner simulator and done page restyled (ADR-050, D23–D24). Cloud-mode and prod-smoke runs still to do against a preview URL.
- Phase 8 (polish) partial, in `rebuild/p8-polish`. Done: haptics and sound with Profile switches (ADR-051, D25), results share image, install prompt, Home skeleton, white manifest background. Not met: the initial JS budget (about 390 KB gz on Home against 180 KB), Lighthouse CI and INP measurement. Streak share has no screen yet.
- Phase 8 gaps closed in `rebuild/p9-hardening` (see the Phase 9 entry below). Lighthouse and bundle targets are still partly open, and the numbers are recorded there.
- Phase 9 (hardening and docs): merged in PR #103 (design lint error mode, presenter restyle, fidelity board published, About credits, demo script, ADR-052). PR #104 fixed the production smoke seed.
- Phase 9 finish (13 and 14 December 2026): in progress on `rebuild/p9-finish`. Closes the open items, runs the full e2e suite. See the section below.

## Phase 8 gaps and Phase 9 (13 December 2026)

Branch `rebuild/p9-hardening`. Commits are small and conventional.

### Performance (Phase 8 gaps)

- The QR library (`qrcode`, which pulls in `dijkstrajs`) ran on every page and every phone. It now loads only when the laptop presenter panel is visible. This was the main cause of the main-thread cost.
- The Supabase browser client is loaded on demand, and runtime zod parses of lesson and story content are gone. Content is typed at build time.
- The splash renders before hydration, so its headline (the LCP element) is in the HTML. Returning users are still sent to Home once the device copy loads (ADR-052).
- Measured with a Playwright run at 390 px (gzip of same-origin JavaScript): `/home` about 282 KB, down from about 359 KB before this change. The budget is 180 KB, so **not met**. The largest remaining pieces are React DOM (70 KB), an unnamed 44 KB chunk, and the motion chunks (about 22 KB and 15 KB).
- Lighthouse 12, mobile, simulated throttling, production build in local mode:
  - `/` (splash, fresh profile, what a first visitor sees): performance **88** (target 90), FCP 0.9 s, LCP 3.9 s simulated (target 2.5 s; 120 ms unthrottled in Chrome), TBT 100 ms (target 200 ms), CLS 0.
  - `/home` before the change: performance 48, LCP 6.6 s, TBT 2,440 ms.
  - LCP is the splash headline. The simulator waits on the render-blocking stylesheet and the font chain. Not fixed further here.
- INP was not measured. It needs a real-device or scripted interaction run, and it is still open.

### Design lint and cleanup

- `src/test/design-lint.test.ts` is in **error mode**. It reports **zero** violations (it had 157 in warn mode). Exemptions are listed in the file with a reason each: the brand constants file, illustration artwork, the share image, lesson content, and fictional partner data.
- Passion One is limited to splash, not-found, error, the Kiwi Party header, the chart card and the logo wordmark. Other headings use Inter bold.
- Legacy components removed: `brand/lime-button`, `brand/glass`, `brand/aurora-background`, `ui/dialog`, `ui/sheet`, the old `/dev/kitchen-sink` page, and the unused `DEMO_PARTNERS` list. The learner routes no longer import aurora or glass.
- Raw emoji in JSX now use `<Emoji>`, or lucide icons for the speaker button.

### Presenter, fidelity and About

- The presenter panel has a dark star-field, the seven journey steps, designer notes, the QR code and a "Fidelity board" link.
- `npm run fidelity:publish` copies the board and its screenshots to `public/fidelity/`, so the link works on the deployed site. The board shows a placeholder for screens not yet captured (five of 17 pairs).
- About has credits: Fluent Emoji (MIT), the reference-screenshot permission, font licences, and the fidelity-board link.
- The engine console (`/engine`) had its display font replaced. Its layout was not re-skinned to §14 in this phase; that is still open.

### Demo and docs

- `docs/DEMO_SCRIPT.md`: the two-minute walkthrough, with the seven steps and what to say.
- README: presenter link, fidelity commands, design-lint rules and credits. ADR-052. D26 in the Delta Register.

### Still open (honest list)

- Lighthouse performance 88 (target 90), LCP 3.9 s simulated (target 2.5 s), and the 180 KB JavaScript budget (about 282 KB).
- INP not measured. Lesson card cross-fade (220 ms, `--ease-out`) not implemented.
- Streak share screen: the route exists, but no Home screen links to it.
- Visual regression baselines not generated: Playwright snapshots are OS-specific, so they need a CI run to produce them.
- Reviewer fidelity pass (the ≥9 scores) not run. It needs an explicit request for a reviewer. Self-scores stay in `docs/fidelity/scores.md`.
- Engine console re-skin (§14) partial. Presenter and About done.
- Full e2e suite deferred to the end of the session, as agreed. CI runs it on this PR.
- Production smoke test runs after the merge (see the final report).

## Phase 9 finish: open items closed, full e2e run

Branch `rebuild/p9-finish`. The numbers below are measured, not estimated. Measurement method is stated for each.

### Performance (spec §1.2.5)

Lighthouse 12, mobile, Moto-class CPU throttling (4× slowdown), simulated network, production build in local mode. Learner state seeded (onboarded, Lesson 1 path complete). Run with `npm run lhci` (Lighthouse CI, `lighthouserc.json`), which is also a CI step.

| Route                               | Performance | LCP   | CLS   | TBT   |
| ----------------------------------- | ----------- | ----- | ----- | ----- |
| /home                               | 100         | 1.3 s | 0.034 | 40 ms |
| /academy (what /learn redirects to) | 100         | 0.7 s | 0.038 | 0 ms  |
| /lesson/welcome-to-finanz           | 100         | 0.6 s | 0.001 | 10 ms |

Targets: performance ≥ 90, LCP ≤ 2.5 s, CLS ≤ 0.05, TBT ≤ 200 ms. **All met on the three routes.**

What changed: Fluent emoji on Home are eager with high fetch priority (the LCP element on Home was a lazy emoji requested after hydration), and Passion One is no longer preloaded on every route (`preload: false`).

**INP:** measured with the web-vitals library in Playwright (`e2e/vitals.spec.ts`) across tab changes and a sheet: 8 ms on both Pixel 7 and desktop projects. Budget 200 ms. **Met.**

**Initial JavaScript on /home: 277 KB gzipped (cold), budget 180 KB. Not met.** Measured by loading /home in Playwright and gzipping every same-origin JavaScript file. The largest parts are fixed by the framework: React DOM 70 KB, the Next.js client runtime about 45 KB, motion about 60 KB across three chunks, and sonner (toasts) about 9 KB. Removing motion and toasts would leave about 210 KB, still above the budget. Reaching 180 KB means replacing React or Next.js, which spec §1.1 rules out ("not re-platforming"). This needs a decision on the budget, not more code changes.

### Motion and screens (spec §11, §9.8)

- Lesson card change: outgoing card fades and shifts −16 px in 110 ms, incoming card fades from +16 px over 220 ms (`src/components/lesson/card-transition.tsx`). Reduced motion keeps a 150 ms fade.
- Streak screen: the Home streak tile opens a sheet with the 🔥 spring, days filling with a 60 ms stagger, and "Share your streak" (the 1080×1920 image route). It is also reached from the presenter (step 4, `/home?streak=1`).
- Presenter steps follow the spec: 1 Onboarding · 2 Home · 3 Lesson 1 · 4 Results + streak · 5 Partner offer · 6 Consent + partner KYC · 7 Done.

### Engine console and About (spec §14)

- `/engine`: near-black background with a static star field, lime kickers, Passion One headline with a lime key word, cards `#151518` with a `#26501D` border. Tokens added in `globals.css`.
- Presenter: the same star field, a `#1A1A1A` device bezel token, and a dark engine-style side panel.
- About: Passion One headlines on the Finanz-style layout, with the credits.

### Design lint

- Added the spec's rule: no uppercase on button text. It checks lines near `<button`, `FzButton` or `<Button`, and ignores headings. The rule passes.
- Passion One allowlist now also names the engine console and About (spec §14). Each entry has a reason in the test file.

### Visual regression (spec §15.4)

- `e2e/visual.spec.ts`: ten screens (Home, onboarding step 1, Lesson 1 cards 1, 5 and 6, quiz with an answer selected, results, streak sheet, Finanz AI, Academy), `maxDiffPixelRatio: 0.01`, animations disabled.
- Baselines are Linux images, generated in the official Playwright container (`mcr.microsoft.com/playwright:v1.66.0-noble`) and committed under `e2e/visual.spec.ts-snapshots/`. A second run in compare mode passed 10 of 10, so they are stable.
- The spec runs only on Linux, so it skips on macOS instead of failing against the wrong baselines.

### Fidelity board (spec §1.2.1)

- `npm run fidelity:capture` captures the three screens that need a flow (onboarding step 6 feature tiles, step 7 "Build a habit", Lesson 1 chart card). `scripts/fidelity-capture-flows.mjs`.
- Duplicate pairs now point at the same captured screen, compared against each Finanz reference (quiz, lesson summary).
- `npm run fidelity:png` renders `docs/fidelity/board.png` (full page), and `npm run fidelity:publish` copies the board and its images to `public/fidelity/`.
- **Not done: the reviewer pass.** Spec §1.2.1 asks for a fresh reviewer subagent that scores every pair at ≥ 9. I did not spawn one, because subagents need an explicit request. Scores in `docs/fidelity/scores.md` are still self-scores and are labelled that way.

### Tests

- `npm run e2e` (desktop and Pixel 7 mobile): **146 passed**, 24 skipped. The skips are the visual tests on macOS (20) and existing skips. Axe runs on every learner route in `e2e/a11y.spec.ts` and passes with no serious or critical issues.
- WebKit iPhone 14: `E2E_WEBKIT=1 npx playwright test --project=webkit-iphone` gives **73 passed, 12 skipped** on the second run. The first run had one timing failure in the fee-drag card test. It passed alone and on the rerun, so it is recorded as flakiness, and the card helper now waits for the transition.
- Fixed in this round: the journey helper waits for the card change to settle, and the presenter test skips on every project except desktop.

### Lighthouse CI

- `lighthouserc.json` runs `npm run lhci` on three routes with a seeded learner (`scripts/lhci-seed.cjs`). The bundle assertion is a warning, because a warm cache under-reports it. CI runs it after the build and uploads the reports.

### Still open

- **Initial JavaScript budget (180 KB):** not met, 277 KB. Blocked by the framework (see above). Needs a decision.
- **Reviewer fidelity pass (≥ 9 per pair):** not run. Needs an explicit request to use a reviewer subagent.
- **Splash LCP in Lighthouse simulation:** the splash is not one of the three routes in the spec. The observed (unsimulated) LCP is 111 ms, but the simulator reports 3.7 s, because it waits on the render-blocking stylesheet and fonts. Not changed.
- **Streak image has no client-side test:** the route is covered by `e2e/polish.spec.ts`. The sheet itself is covered only by the visual baseline and the INP journey.

## Phase 9 complete: the remaining items (14 December 2026)

Branch `rebuild/p9-complete`. Each number below is measured in this round unless stated otherwise.

### What is done

- **Initial JavaScript on /home: 257 KB gzipped (was 278 KB).** Changes: the toast library loads on the first toast (`src/lib/toast.ts`, `src/components/ui/lazy-toaster.tsx`); the journey logic no longer imports the lesson bodies (`src/content/lessons/ids.ts`, `paths.ts`, with a test that keeps them equal to the catalogue); the duplicate `cn` package is removed from the card component. The budget of 180 KB is **still not met**. See "Why 180 KB is not reachable here" below.
- **Motion (§11), in the places it was missing:** a wrong answer floats "−1" with a green heart and flashes the hearts pill (`heart-loss.tsx`, `heart-flash` keyframes); Home bubbles pop in with a 60 ms stagger and the tiles rise with a 40 ms stagger; each screen change in the learner app fades and rises 8 px in 180 ms (`src/app/(app)/template.tsx`); the results arrow enters in 400 ms.
- **News: six articles** (was three). Three new ones cite F-14 (RBI inflation target, renewed 25 Mar 2026), F-15 (EPF rate 8.25% for 2025-26) and F-16 (UPI volume, November 2026). Each source is an official page or a dated report, listed in `facts.ts`. The compliance tests pass for every article.
- **Passion One (§12.4):** the font is no longer preloaded on every route. The browser downloads it only when a screen that uses it renders text in it. A separate font instance per screen was not added, because every display moment would then need a wrapper.
- **Visual baselines:** the visual spec now runs with reduced motion, so each screenshot shows the settled screen. The baselines were regenerated in the Linux container. The update run and a second compare run both passed 10 of 10, and the regenerated images are identical to the committed ones.
- **Fidelity:** all 17 pairs have a captured screen, and the board PNG is current.
- **E2E:** the card helper waits for either Continue or Finish, and the two body-text checks in the card tests have a 15-second budget. The suite was flaky under full load; these are the fixes, and they do not change what the tests check.

### Why 180 KB is not reachable here (measured)

Source-map attribution of the Home chunks (gzip, 14 Dec 2026):

| Part                                               | KB gzipped |
| -------------------------------------------------- | ---------- |
| React DOM (react-dom, compiled)                    | 67         |
| Next.js client runtime (router, RSC client, React) | about 80   |
| motion (motion-dom and framer-motion)              | about 52   |
| tailwind-merge (our `cn` helper)                   | 9.5        |
| Everything else (app code, content, icons)         | about 45   |

Framework (React and Next.js) alone is about 147 KB. Adding the class-merge helper brings it to about 157 KB. The app code and motion add about 100 KB. Reaching 180 KB would mean removing motion from Home (its animations are in the spec) and cutting the app code by about 20 KB more. That trade-off is a decision for the owner. The numbers are the basis for it; no further code change is recommended before that decision.

### Still open, and why

- **Initial JavaScript budget (180 KB):** not met (257 KB). Needs a decision: keep motion and accept a revised budget near 250 KB, or remove motion from Home.
- **Reviewer fidelity pass (spec §1.2.1):** not run. The spec asks for a fresh reviewer that never saw the build. Subagents run only on an explicit request, so this waits for the owner's approval.
- **+50 kiwis for completing the SIP path (spec, D-list):** not built. The reward would need a database function change, which requires a migration on the live project. That needs approval.
- **Splash LCP in Lighthouse simulation:** the splash is not one of the three spec routes. Its observed LCP is about 110 ms; the simulator reports about 3.7 s. Not changed.
- **Motion table items not built:** the correct-answer kiwi flight along an arc with a pill pulse, the check mark that draws itself, and the AI orb shimmer while streaming. They need positions and state that the screens do not expose yet.
- **Human checks (cannot be done from here):** a real-device pass on Android Chrome and iOS Safari, a screen-reader pass, the partner contract, and an editorial read of the news copy. `docs/QA_SCRIPT.md` lists the steps.

## Owner decisions applied (14 December 2026)

- **Budget revised to 265 KB** (ADR-055). Measured 258.8 KB on /home, mobile, cold cache. `e2e/bundle.spec.ts` enforces it. The original 180 KB is not reachable without removing motion from Home (see above).
- **Fidelity review run.** A fresh reviewer scored the seventeen pairs first, before any fixes. The scores were 3 to 8; no pair reached 9. The reviewer does not know the Delta Register, so several of its top mismatches are logged deltas (splash user-count claim D13, journey art D16, emoji substitutions D17, photo panel D18). Real gaps closed in this round:
  - Profile's kiwi count is en-IN formatted (money rule).
  - The top bar shows on Home, Academy, News and Shop only (§8.4).
  - The splash shows the Finanz wordmark (§9.1).
  - The Lesson 1 intro headline is lime (§9.3).
- **Not closed, from the reviewer's list:** the lesson summary card type and NumberedCard summary (pairs 06 and 11), the sticky Continue and Check footers (06, 07, 09), the red inflation tile and dashed "you save" line on the savings chart (09), the FZ flag illustration on the onboarding grid (04), the shop price format (15), the Profile header card and back chevron (16), the Kiwi Party header height (17). Each is a layout or content change on a screen that the e2e tests depend on, so each needs its own step.
- **+50 kiwis path reward:** approved and built. The rule is migration 0017 (`supabase/migrations/0017_path_completion_reward.sql`), applied to the live project (finanz-india). The device pays the same amount in demo mode.

P03 workbench shipped in #122. P04 adds sample exercises and assistant naming on the separate market routes. See docs/radar/STATUS.md.

P04 released in #123. P05 adds two isolated courses. See docs/radar/STATUS.md.

P05 released in #124. See docs/radar/STATUS.md for sample Radar access.

P06 released in #125. See docs/radar/STATUS.md for sample connector access.

P07 released in #126. See docs/radar/STATUS.md for the sample wallet.

P08 released in #127. See docs/radar/STATUS.md for the recommendation bank.

P09 released in #128. See docs/radar/STATUS.md for feed access.

## Radar P11 · Kiwi

P10 released in #129 at 8df3c81. P11 adds contextual sample answers, conversation history and mock calls to both sample phones and labs. The legacy learner routes are unchanged.

## Radar P12 · Personal spaces and automations

P11 released in #130 at bc1f0b3. Open My space on /it or /in. Preview 15 rules, save preferences, opt into simulated alerts and compare a lock screen with the in-app WhatsApp view. Kiwi can open the template list. Advance the lab month with the Monday rule active to inspect bounded catch-up.

## Radar P13 · Bills and protection

P12 released in #131 at 6ee792c. Open My money and choose Bills or Insurance. Verify an independent sample, compare equivalent inputs and explicitly link a document to share a result with Radar, Home, tips and Kiwi. My space shows sample receipts.

## Radar P14 · Debt, tax and pension

Open My money on /it or /in to review instalments, compare mortgage costs and check payslip permissions, paperwork and pension projections. Lab result controls open the corresponding module.

## Radar P15 · Investi portfolio

Open My money → Investing in the personal sample or jump to Investi in the lab. Six fictional themes, watch and manual records, broker snapshots, dated sample stories, allocation and a US paper ledger. India remains educational.
