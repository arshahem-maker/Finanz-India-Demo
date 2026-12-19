# Decision log (ADRs)

Format: date · decision · why · consequence. Pre-approved decisions from MASTER_PROMPT §2B.1 are recorded here directly, with no waiting.

## ADR-001 · Scaffold Next.js in scratch space, then copy into the repo (Phase 0)

- Decision: run `create-next-app` in a scratch directory and copy the result into the repo root. The `_scaffold` name in the spec is invalid for npm (names cannot start with an underscore).
- Why: no temporary folder to delete, and no `rm -rf` (blocked by a hook).
- Consequence: none. The repo is clean.

## ADR-002 · `@types/node` pinned to 22 (Phase 0)

- Decision: `@types/node@^22`, not `^20`.
- Why: Vitest 5 and `@testing-library/jest-dom` 8 declare peer ranges of `^22 || >=24`. The project runs on Node 22 LTS.
- Consequence: CI uses Node 22.

## ADR-003 · shadcn/ui initialised with base-nova style and the scaffold's Geist fonts (Phase 0)

- Decision: keep shadcn's generated tokens for now. Phase 2 replaces them with the Finanz tokens from MASTER_PROMPT Part 7.1 and the Passion One and Inter fonts.
- Why: Phase 0 only needs a working toolchain.
- Consequence: `src/app/globals.css` and `src/app/layout.tsx` are placeholders until Phase 2.

## ADR-004 · `cn` comes from `clsx` and `tailwind-merge`, not the npm package `cn` (Phase 0)

- Decision: `src/lib/utils.ts` implements `cn` locally. The shadcn components import it from `@/lib/utils`. The `cn` npm package was removed.
- Why: the generated components imported an unrelated npm package called `cn`. We already depend on `clsx` and `tailwind-merge`.

## ADR-005 · Turbopack root pinned to the project (Phase 0)

- Decision: `turbopack.root` is set in `next.config.ts`.
- Why: a stray `package-lock.json` in the home directory made Next pick the wrong workspace root and warn during the build.

## ADR-006 · `cacheComponents` and `partialPrefetching` left on from the scaffold (Phase 0, revisit in Phase 1)

- Decision: keep the scaffold defaults for now.
- Why: nothing reads cookies or Supabase yet. Phase 1 wires anonymous auth through `proxy.ts`, and the setting must be re-verified then, because cached components and per-visitor sessions interact.

## ADR-007 · Test scripts that have no tests yet use `--passWithNoTests` (Phase 0)

- Decision: `content:check`, `db:test` and `e2e` pass when there are no specs. Each gets real specs in its phase (`db:test` in Phase 1, `content:check` in Phase 3, `e2e` in Phase 5).
- Why: CI must stay green on `main` at every merge.

## ADR-008 · Leak scanner in pure Node with no shell patterns (Phase 0)

- Decision: `scripts/scan-leaks.mjs` runs `git diff --cached` (or `git log -p --all` with `--history`) through `execFileSync`, not a shell. It reports file and line only.
- Why: the patterns come from MASTER_PROMPT Part 2 rule 3. The scanner's unit test builds its fake value at runtime, so the test file contains no secret-shaped literal.

## ADR-009 · Plugin mandates overridden under §2B.1 (Phase 0)

- Decision: the Postman SessionStart mandate, the beads/Dolt task-tracking rule, and the "no fallbacks" rule are not applied where they conflict with MASTER_PROMPT. Local demo mode stays as an approved, visible fallback.
- Why: MASTER_PROMPT and CLAUDE.md are the user's own instructions and take precedence over plugin mandates (§2B.1).

## ADR-010 · Commit attribution

- Decision: every commit ends with the Claude Haiku 5.5 co-author line. Pull requests end with the Claude Code attribution line.
- Why: the session's attribution rule.

## ADR-011 · Supabase project `finanz-india` in `ap-south-1` (Phase 1)

- Decision: the project ref is `ssjxjsuzvchqgtaxkrmi`, in the org from the spec. The existing project "Zeta" stayed untouched, so no pause was needed (free tier allows two).
- Why: the spec's region is Mumbai. The DB password lives only in `supabase/.db-password` (gitignored, mode 600).
- Consequence: the auth config is pushed with `supabase config push`, which sets anonymous sign-ins on and the site URL to the production domain.

## ADR-012 · Secret key must be fetched with `--reveal` (Phase 1)

- Decision: `npx supabase projects api-keys --reveal` is the only way to get the full `sb_secret_…` value. Without the flag the CLI masks it (the first 14 characters followed by middle dots).
- Why: a masked value returns 401 "Invalid API key". The first attempt failed for exactly this reason. The fix is recorded so nobody repeats it.

## ADR-013 · Migration `0004_harden_trigger_grants.sql` (Phase 1)

- Decision: after the security advisor reported that `handle_new_user()` could be run as an RPC, `0004` revokes EXECUTE from public, anon and authenticated. Triggers still fire without it.
- Why: smallest fix, required by the spec ("make the smallest fix, log it in DECISIONS"). `db:test` applies it after `0003`.

## ADR-014 · Accepted advisor findings (Phase 1)

- `engine_overview` is `SECURITY DEFINER` and executable by anon and authenticated. Intentional: `/engine` is public by design and returns aggregates only (§6.2).
- Anonymous-access policy warnings on `profiles`, `user_stats`, `leads`, `lead_events`, `lesson_progress`, `nudges`, `quiz_answers` and `consents`. Intentional: anonymous users are the `authenticated` role, and every policy is scoped to `auth.uid()` (DPDP-safe, owner-only).
- INFO notices: `events` and `ai_usage` have RLS and no policies (server-only by design). Unused-index notices are expected before any traffic.
- No ERROR-level findings.

## ADR-015 · Cache Components: `connection()` instead of `dynamic` (Phase 1)

- Decision: with `cacheComponents: true` (kept from the scaffold), the build rejects `export const dynamic`. Route handlers call `await connection()` to render per request.
- Why: that is the documented pattern in the bundled Next 16 docs.

## ADR-016 · Card partner renamed from Kesar Bank to Tulsi Bank (Phase 1)

- Decision: the card partner is `tulsi-bank`, offer `tulsi-firstcard`. The brief's backup list (§11.2) is used.
- Why: a web search for "Kesar Bank" returned a historical 1906 Indian bank with the same name. "Tulsi Bank" returned no registered bank. Partner names are fictional and labelled either way.

## ADR-017 · Keep-alive cron (Phase 1)

- Decision: `vercel.json` schedules `/api/cron/keepalive` daily at 05:17 UTC. The route checks `Authorization: Bearer $CRON_SECRET` with a constant-time comparison, pings the database, and calls `cleanup_stale_anonymous_users`.
- Why: MASTER_PROMPT §15.2 step 5. The bearer check is unit-tested in `src/lib/cron-auth.test.ts`.

## ADR-018 · Vercel project linked to GitHub (Phase 1)

- Decision: the Vercel project `finanz-india-demo` (scope `arshahem-maker`) is connected to `arshahem-maker/Finanz-India-Demo`, so merges to `main` deploy to production. Environment variables are set for production, preview and development.
- Why: MASTER_PROMPT §15.2 steps 2 to 4.

## ADR-019 · Recover from a rejected anonymous session (Phase 3)

- Decision: when `/api/sync` returns 401, the client drops the stored session, signs in anonymously again, and retries from the queue. Pending onboarding answers are never lost.
- Why: the production browser still held a session for an anonymous user that had been removed on the server. The sync queue retried forever. Sessions can be revoked server-side, so the client must not assume the stored session is valid.
- Verified: reproduced locally (user deleted, then onboarding), and the queue drained with the correct cloud row.

## ADR-020 · Suspense around the presenter, and per-request lesson pages (Phase 4)

- Decision: the root layout wraps `PresenterShell` in `Suspense`. The lesson route calls `connection()` before reading params.
- Why: the shell reads the pathname at the root, which Cache Components rejects during prerender of a dynamic route. This is the documented fix, and it changes nothing the learner sees.

## ADR-021 · Results shown inside the lesson route (Phase 4)

- Decision: the results screen renders inside `/lesson/[lessonId]`, not a separate `/results` route.
- Why: the score is already in the player state. A second route would need the same data passed between pages.

## ADR-022 · SIP path incomplete until Phase 6 (Phase 4)

- Decision: the SIP path lists five lessons from the spec. Only two exist, so `path_completed` is not emitted yet. The readiness meter uses five as its total.
- Why: the offer must not unlock before the path is really complete (spec §8.4). The gating is correct; the content is the gap.

## ADR-024 · Local demo leads and cloud leads share one state machine

In local demo mode (`NEXT_PUBLIC_FORCE_LOCAL_MODE=true` or the store's `local` mode), the handoff, the partner steps and the done screen keep leads on this device. Transitions use the same `canTransition` rules as the server. The UI shows the same local-mode banner as the rest of the demo. Cloud mode posts to the routes. Both paths are in `src/lib/lead-client.ts`.

## ADR-025 · Partner events are signed on the server only

The browser never holds `PARTNER_WEBHOOK_SECRET`. `POST /api/simulator/partner-event` checks that the caller owns the lead, signs the canonical payload and calls the postback handler, which verifies the HMAC. The postback's canonical payload is `refCode, partnerId, event, meta, timestamp`, in that key order.

## ADR-026 · Unknown offers render the not-found page with status 200 (accepted)

Partial prerendering and Cache Components do not allow `dynamicParams = false`, and the shell streams before `notFound()` runs, so an unknown `/offer/<id>` shows the on-brand not-found page with HTTP 200. Fix later with a proxy-level 404 for unknown offer ids. Tracked in PROGRESS.md.

## ADR-027 · Lead references are Crockford base32 from crypto.getRandomValues

`FZ-` plus 8 characters from `0-9A-Z` without I, L, O and U. Generated in `src/lib/ref-code.ts` and used by the API and by local mode.

## ADR-028 · Merge commits instead of squash merges

Decision: PRs merge with a merge commit (`gh pr merge --merge --delete-branch`). Owner's choice, so branch history stays visible on `main`. Earlier PRs (#1–#13) were squash merges, and their branch history is not visible on `main`.
Trade-off: more commits on `main`, in exchange for a graph that shows each branch joining `main`.

## ADR-029 · Offers unlock on path completion, checked on the server

Each offer names its learning path. The client hides the offer until the path is complete, and `POST /api/leads` checks `lesson_progress` again and refuses with 403 `not_eligible` otherwise. The qualification snapshot (lessons done, path score, readiness) is computed from real progress. The checklist is excluded from readiness until it is tracked, rather than assumed done.

## ADR-030 · Write-route limits are counted from the database

Leads: at most 10 per visitor per IST day. Consents: at most 100 per visitor in total. Both count rows, so the limit holds across serverless instances. A capped request gets 429 with a plain message and writes nothing. The IST day boundary is tested.

## ADR-031 · Supabase security advisors triaged for handover (no ERROR)

Run on the live project. No ERROR-level findings. Accepted WARN and INFO items:

- `ai_usage` and `events` have RLS but no client policies. They are server-only by design, so clients should never read them.
- `engine_overview` is SECURITY DEFINER and callable by anon and authenticated. The public console needs it, and it returns aggregates only (ADR-029 and the spec's section 6.2).
- Anonymous-access policies on the per-user tables. Anonymous sign-in identifies a visitor, and each policy only exposes that visitor's own rows.
- Leaked-password protection and MFA are off. The app has no password login, so these do not apply.

## ADR-032 · Security review for handover (findings and status)

Scope: every API route, the admin-key usage, input validation, rendering of user text, client-side secrets, live headers and the dependency tree. Method: code survey, live probes of the production URL, and `npm audit`.

Results:

- Protected endpoints refuse anonymous calls with 401: export, erase, profile, simulator, the cron route (without its bearer token) and the lead read. Partner postbacks without a valid signature get 400 or 403.
- No `dangerouslySetInnerHTML` or raw HTML rendering. No secret is referenced by client code. The dev-only kitchen sink returns 404 in production.
- `npm audit --omit=dev`: 0 vulnerabilities.
- Headers live: `nosniff`, a strict referrer, a permissions policy, `SAMEORIGIN` framing and a CSP.

Findings:

- Fixed: the production CSP allowed `'unsafe-eval'`. Production builds no longer include it. Test added for CSP violations on the journey.
- Accepted, medium: the CSP still allows `'unsafe-inline'` for scripts, which Next's hydration needs without nonces. Nonce-based CSP would need dynamic rendering for every page, which the cache-components setup avoids. Revisit when nonces are compatible with the static shell.
- Accepted, low: partner postbacks have a five-minute replay window with no nonce. Transitions are idempotent and terminal states cannot be left, so a replay can repeat an event but cannot reverse one.
- Accepted, low: validation errors return zod's issue list. It describes the schema, not any data.
- Accepted: local demo mode keeps name, stage, goal and income on the device, in the learner's own browser storage. Cloud mode stores them in the database, behind row-level security.
- Accepted: the anonymous sign-up rate limit from Supabase applies per IP. The app backs off and retries.
- Open: the independent review of the live URL. It needs a fresh reviewer with only the brief, which has not been run yet.

## ADR-033 · Practice to refill on the out-of-hearts screen (Phase 9 review fix)

- Decision: the out-of-hearts screen offers **Practice to refill** (MASTER_PROMPT §8.3). It opens `/practice`, which asks up to three quiz questions from lessons the learner has finished. Each right answer gives one heart, capped at five. The lockout rule itself (one heart per 30 minutes, lost on each wrong answer) is unchanged.
- Why: the spec names practice as the way back when hearts run out, and the screen did not offer it. The independent review flagged the hearts lockout as a blocking FAIL. Keeping the 30-minute rule and adding the practice route closes the spec gap without taking money or a timer off the learner.
- Consequence: `POST /api/hearts/practice` checks each answer against the lesson content and requires the lesson to be completed by the learner. It grants hearts with the same refill rule as the lesson route (`applyPracticeCorrect`, unit-tested). In local mode the device does the same. The practice button only appears once a lesson is completed. Repeat practice can refill hearts without limit; the cap of five is the only brake. Acceptable for the demo.

## ADR-034 · Kiwi shop deferred (cut line, Phase 6 / 9)

- Decision: the kiwi shop (frames, themes, streak freeze for 100 kiwis) is not built. It is the third cut line in MASTER_PROMPT §17.
- Why: it is cosmetic, it does not affect the 7-step journey, consent, disclosures, presenter mode or the lead maths, and the time-box after Phase 5 put it after the required items.
- Consequence: kiwis are still earned and shown, but cannot be spent. Profile does not show a shop. The starting streak freeze and the streak rule still work.

## ADR-035 · Finanz AI without a paid or keyed model (Gemini workaround)

Context. `/api/ask` answers from retrieval first (MiniSearch over the lessons and glossary, free, no key, no data leaves the server). The optional Gemini layer replaces that answer only when `GEMINI_API_KEY` and `GEMINI_MODEL` are set, the learner is signed in and under the daily limit, and the reply passes the compliance check. The project has no key, so the Gemini layer is inert. The spec's own cut line (§17) names this exact case: "Gemini (keep retrieval)".

Options considered, all free:

1. **Keep retrieval only (chosen, live now).** Zero cost, zero keys, works offline in the demo, and every answer is a lesson passage. Trade-off: answers quote lessons rather than rephrasing them. Fund and return picks are refused by pattern (PR #54).
2. **Free-tier Gemini key from Google AI Studio.** Free with a Google account, no card. This is a key, so it needs the owner to create one and set `GEMINI_API_KEY` and `GEMINI_MODEL` on Vercel. The code path is already written and tested with a stubbed network. Recommended if the owner wants generated wording.
3. **In-browser model (WebLLM or similar).** No key and no server cost, and it runs on the device. But it downloads a model of several hundred megabytes, needs WebGPU (missing on many phones and in headless browsers), and needs CSP changes for workers and model hosts. It cannot be verified in this environment, so it was not built.
4. **A hosted free model from another provider.** Still a key, so it has the same set-up cost as option 2 and adds a second vendor.

Decision. Ship option 1 now. Option 2 is a one-minute change for the owner and needs no code. Option 3 is logged as the next step if a fully keyless generated answer is wanted.

Consequence. Finanz AI works for every learner with no key. The answers are retrieval answers, and `/ask` says so through its disclaimer. The Gemini path stays dormant with its tests.

## ADR-036 · Kiwi shop ownership and the engine daily series (migration 0005, applied)

- Decision: migration `0005_shop_and_engine_daily` adds `shop_purchases` (one row per learner per item, primary key stops a double purchase) and `engine_daily(p_days)`, an aggregate-only function that returns leads and activations per IST day with counts under 5 masked as -1, the same floor as `engine_overview`. Applied to the live project after the user approved it.
- Why: the shop needs the server to remember ownership, and the daily chart needs a per-day series the existing aggregate did not have.
- Security: `shop_purchases` has RLS enabled with no policies and no grants to anon or authenticated, so only server routes (admin client after the session check) read or write it. The advisor reports this as INFO, by design. `engine_daily` is granted to anon and authenticated like `engine_overview`, which the advisor already flags as WARN; it returns only counts, so the exposure matches the existing decision in ADR-031.
- Prices: the spec gives the streak freeze price (100 kiwis) but not the theme or frame prices. Themes cost 60 kiwis and frames cost 40 kiwis. These are a product choice, and they are set in `src/lib/shop.ts`.
- Cloud routes: `GET /api/shop` (balance and owned items), `POST /api/shop/buy` (ownership row first, then a conditional kiwi spend; the ownership row is removed if the spend fails). `POST /api/shop/streak-freeze` is unchanged.
- Local mode: the same rules run on the device.
- Cosmetic only: themes change the lime accent tokens. Frames add a ring to the profile heading. Nothing here can buy anything financial.

## ADR-037 · Promo film as a separate Remotion package (Phase 10)

- Decision: the 39-second promo film lives in `video/`, with its own `package.json`, lockfile and dependencies. The root `tsconfig.json`, the ESLint config and the Next build all exclude it. It renders to `exports/deck/promo.mp4`, which is git-ignored, from the deck-kit PNGs and the QR code.
- Why: MASTER_PROMPT Phase 10 requires it to stay out of the app build. Remotion's dependencies are large and need headless Chromium.
- Content: every on-screen claim comes from the product or the facts register. The end card says the demo partners are fictional and education is the only purpose.
- Rendering: `npm run render` inside `video/`. Renders need no ffmpeg install, because Remotion ships its own build.

## ADR-038 · Credit offers stay closed until a product-specific policy exists (repair 06)

- Decision: no credit offer is shown as available. The client and the server both fail closed. The server derives qualification from verified path progress, not from anything the device sends.
- Why: the policy for credit products (who may be offered one, what must be disclosed, what counts as a sound reason to apply) needs a product owner and a compliance review. Neither exists for this demo. Showing an offer without that policy would make an unreviewed financial recommendation.
- Recommendation taken: keep the credit path disabled with the "Coming soon" stub described in the cut lines. Revisit only with a written policy.
- Status: closed for this demo. Reopen only with a written policy and a review.

## ADR-039 · Every statistic in lesson copy traces to the facts register (repair 05)

- Decision: each number in the lessons, stories and designer notes must either match an entry in `src/content/facts.ts` or be labelled as an illustration with its assumptions stated.
- Audit, 13 Dec 2026: every statistic in `src/content/lessons`, `stories.ts` and `designer-notes.ts` was checked. The SIP figures match F-05. The F&O figures match F-01 and F-02. The PF rate is labelled general knowledge (G-02). The remaining amounts are labelled illustrations or quiz values.
- Not covered: the human editorial read of every screen (Indian English, tone). That remains open and needs a person.
- Primary checks this round: NSE Market Pulse, July 2026, Table 63 (under 30 share), NSDL's August 2026 workbook and CDSL's August 2026 statistics (demat total). See `src/content/facts.ts`.

## ADR-040 · The public engine stays aggregate-only (repair 09)

- Decision: the observed view of `/engine` shows only suppressed aggregates. It does not show a leads table, a "Ready for investing" segment or top lessons. The synthetic cohort is off by default and labelled. The live label ("updates every 5 s") is shown in the observed view.
- Why, against spec §8.12:
  - The leads table: migration 0006 withdrew the legacy overview because it exposed individual referrals. The public engine cannot return rows about individuals, even with reference codes, without a new decision and a privacy review.
  - "Ready for investing" and top lessons: these need counts that stay above the suppression threshold. The observed demo data does not reach it, so the segment would show as withheld in the observed view. It is shown in the synthetic cohort only.
  - The synthetic cohort default: the spec says on by default. We keep it off, so that illustrative numbers are never mistaken for observed ones. The toggle stays in the header with its label.
- Recommendation taken: keep the engine aggregate-only and record these three deviations here. Reopen the leads table only with a privacy review and a new migration.
- Status: closed for this demo.

## ADR-041 · Reviewed answers replace live generation for the suggestion questions (Gemini workaround)

- Decision: the five suggestion questions in Finanz AI are answered from reviewed text in `src/content/ask-answers.ts`, written from the lessons and the facts register and checked by the compliance tests. Every other question keeps retrieval (ADR-035).
- Why: the Ask route only ever allowed generation for those five fixed questions. A reviewed answer gives the same result with no key, no cost, no latency and no risk of an unreviewed sentence. It also fixes the retrieval answers for these questions, which glued card headings into sentences and linked unrelated lessons.
- Alternatives researched, 13 December 2026:
  - Vercel AI Gateway with the deployment's OIDC token: no API key to store, budgets can cap spend. This team has no Gateway budget or usage yet, and a free allowance could not be confirmed, so it may bill the team. Use it only with a written budget if free-form generation is ever wanted.
  - Chrome's built-in model (Prompt API): free and on the device, but only in some desktop Chrome builds with enough hardware, and it is a Gemini model.
  - An in-browser open model (WebLLM or transformers.js): free and keyless, but a download of hundreds of megabytes, slow on phones, and harder to keep within the compliance rules.
  - Free hosted tiers (Groq, OpenRouter, Hugging Face, Cloudflare Workers AI): each still needs an account token.
- Result: generation is not needed for the demo. `FINANZ_AI_GENERATION_ENABLED` stays off. If it is turned on later, it never overrides a reviewed answer.

## ADR-042: India edition rebuilt for fidelity to the Finanz app (v2)

- Context: the Finanz team reviewed the build and said it reads as a different app. They asked for the India edition to look like their own product, with changes only where India requires them. The spec is `MASTER_PROMPT_V2`.
- Decision: rebuild the learner UI to Finanz's own patterns (tokens, Inter and Passion One use, tab bar, Home, lesson and quiz components, 3D emoji). Keep the backend, consent, partner, compliance and facts machinery. Each intended difference is logged in `docs/DELTA_REGISTER.md`.
- Permission: the reference screenshots and mockups are shared with the Finanz team's permission and committed under `docs/reference/finanz/` for this case prototype only.
- Facts: the spec's "verify before use" step was skipped at the product owner's instruction. Facts still need a `facts.ts` entry with a source, and lesson statistics still come only from `facts.ts`.
- Phases: nine PRs, one per phase, each merged only after CI is green. Phase 0 (reference pack, Delta Register, fidelity board tool) is this PR.

## ADR-043: The v2 component gallery is public

- Context: the spec's gallery is a dev-only page, but the e2e suite runs against the production build, so a dev-only page cannot be checked by axe in CI.
- Decision: `/dev/kitchen-sink/fz` renders the `src/components/fz` library with demo data only (no user data, no network calls). It is public and covered by `e2e/fz-kitchen.spec.ts`. The original `/dev/kitchen-sink` stays dev-only, as before.
- Consequence: the gallery is visible on the live site. It shows no personal data and is labelled as a component gallery.

## ADR-044: v2 route map and permanent redirects

- Decision: the learner routes move to the Finanz tab structure (MASTER_PROMPT_V2 §9.0): `/academy` (path and practice), `/ai`, `/news`, `/shop`, `/review`, `/kiwi-party`. Profile stays at `/profile` and is reached from the avatar.
- Old paths answer with a permanent (308) redirect, and query strings pass through: `/learn`, `/tools`, `/tools/:tool`, `/ask` and `/practice`.
- The kiwi shop moved from Profile to `/shop`. Profile keeps a link to it.
- `/news` and `/kiwi-party` are stubs until Phase 6.
- Shareable tool links (`/tools/splitter`, used in the calendar export) still work through the redirect and are not rewritten.

## ADR-045: Phase 4 onboarding, splash and Home

- The onboarding has eight screens (goal, stage, knowledge, time, adult, feature tiles, habit with optional payday, plan), with the progress bar on the seven questions.
- Goal cards map to the existing goals. Three cards share the first-SIP goal, so the ring follows the tapped card.
- The adult checkbox became its own step. Income is not asked during onboarding (§9.2).
- The payday setting moved from Home to Profile, and onboarding step 7 saves an optional payday.
- Splash claim: the spec's "500,000+ new investors" is Finanz's own count, so this prototype uses a truthful line instead (D13).
- Story bubbles open the existing story player. The new story content and the StoryViewer wiring follow with News in Phase 6.

## ADR-046: Lesson 1 and the Lesson 1 card types (Phase 5, part)

- Lesson 1 `welcome-to-finanz` is the first lesson of every path, so a fresh learner starts there. Path progress, badges and the offer lock now wait for it. The existing tests were updated for this.
- The Lesson 1 numbers are derived in `src/lib/lesson1.ts`. The real-value rule is the spec's: each deposit deflated at 5% a year for the time left, which gives ₹3,07,133. The invested figure is ₹11,37,998 at 8% effective annual, compounded monthly. The copy's lakh figures are tested against these.
- Four new card types: `emojiList`, `stat` (with a source and an optional donut), `chart` (kind-based; series and tiles come from code, and the footnote is required), and `complete`. Intro and concept cards take an optional icon and callout.
- Emoji names in cards are limited to the manifest, enforced by the schema.
- The lesson header is the Finanz row (close, progress, hearts). The "Ask Finanz AI" chip is now a floating 52px button with the same accessible name.
- Not done in this step: re-typing the existing 16 lessons, the restyle of the quiz, results, streak and out-of-hearts screens, the dark "Ready to begin?" intro, and the draggable AI button.

## ADR-047: Phase 5, part 2 — the 16 lessons, the quiz, results and out-of-hearts

- Each lesson has one "What you'll learn" emoji list after its intro (three items, written from the lesson's own topics). `sip-first-checklist` gained an intro. The showcase lesson's order test was updated.
- Lesson titles are sentence case with a leading manifest emoji, rendered as a 3D image by `LessonTitle`. Card titles are sentence case. Card titles are not given emoji, to keep the sentence-case rule simple; intro, concept and end cards take an icon instead.
- The player's card heading is Inter bold, sentence case. Quiz cards use the Finanz pill, the centred question and the Finanz option styles. Answer logic is unchanged.
- The results and out-of-hearts screens use the full-screen moment. Results shows a Hinglish line by score (D10). The aurora import is gone from learner routes.
- Lesson 1 opens on a dark "Ready to begin?" moment (§9.3).
- Kept labels that the e2e suite relies on: "Practice to refill", "Your results", "Continue learning". The spec's "Review now" wording was not used.
- Not done: the draggable AI button, the photo panel (D18), and the fidelity review for the lesson screens.

## ADR-048: Phase 6a — Academy and Finanz AI

- Academy has one header and a Path | Practice control. Path shows "Your personal path" as a light curve with a dot at the learner's position, the active path's lessons with state icons, the other paths, and a Change path sheet. Practice tiles are full-width 96 px tiles with an emoji.
- One emoji per path: sip-path top hat, salary-path money bag, safety-path evergreen tree, credit-path credit card, shield-path warning. These come from the shipped manifest.
- Path titles are sentence case with acronyms (for example "First salary → first SIP").
- Finanz AI keeps the retrieval pipeline and the hydration gating. The screen has a breathing orb, a white chat sheet, Finanz-style bubbles and an input bar. The source chip keeps the "Read:" wording, because the e2e suite relies on it.
- The greeting keeps this app's truthful wording rather than the Finanz store copy.

## ADR-049: Phase 6b — News, Kiwi Party, Shop and Profile

- News has three explainers, not six. Each is built only from facts already in `facts.ts`, with the source date as "as of". No new numbers are added, because new facts need sourcing first (D19).
- Kiwi Party has a live countdown to Sunday 23:59 IST, a demo leaderboard with fictional first names, and the learner always on the list. "Join the party" opens Review (D20).
- The shop is restyled to the Finanz pattern. The theme options are removed (D22). Power-ups, profile frames and demo gifts remain, and the heart refill is free through Review.
- Profile drops the income band field (D21). The spec says income is never asked, and this field asked for it.
- Profile stats are tiles with their emoji.

## ADR-050: Phase 7 — the partner journey

- The offer is a lesson-card layout with a sponsored tag, the partner callout (fictional, and paid by the partner), the three steps, and two equal-weight choices: "Continue to partner" and "Not now". The unlock rules are unchanged, and the locked offer still names the next lesson.
- The consent screen does not offer toggles. The simulator refuses profile sharing (`createHandoff` throws), so a toggle would promise a choice that the backend cannot honour. The screen says that nothing is shared (D23). A field-level consent design needs a backend decision first.
- The partner simulator uses a neutral grey skin (D24). The done page uses the Finanz cards, buttons and emoji. The sharing receipt stays, because it is the transparency the spec asks for.
- The "+50 kiwis for completing the path" reward is not added here. It needs a server rule, and the done page keeps its current kiwi behaviour.

## ADR-051: Phase 8 — motion, haptics, sound, share images, install

- Sound and haptics are on by default. Each has a switch in Profile, stored in the device copy. Sound plays only when the page is visible and the setting is on. Haptics stop under reduced motion, as before (D25 for the WAV format).
- Results has a "Share your result" button. It makes a 1080×1920 PNG with `next/og` at `/api/share/results/<lesson>?accuracy=&kiwis=`, and shares it through the Web Share API with the file, or downloads it.
- The image renderer does not fetch localhost or private addresses, and it does not accept `runtime` under Cache Components. The two emoji the image uses are embedded as data URLs (`scripts/make-share-emoji.mjs`), so the route needs no network. The renderer also needs a flex container for any `div` with several children, and it does not handle React fragments.
- Streak share is served at `/api/share/streak/<days>`, but no streak screen links to it yet.
- The install prompt waits for the browser's install event and the first completed lesson, shows once, and is remembered after "Add" or "Later". It is not shown on iOS, which has no install event.
- Home has a skeleton in the shape of its layout while the device copy loads.
- The manifest background is white (§12.6).
- Not met: the initial JavaScript on `/home` is about 390 KB gzipped, against a 180 KB budget. The largest parts are React DOM (70 KB), the Supabase browser client (68 KB), motion (44 KB) and zod with the lesson content (42 KB). Supabase is imported by about thirty client modules, including the store's sync code, so removing it from the first load is a refactor to schedule on its own. Lighthouse CI and an INP measurement are also not set up.

## ADR-052: Phase 9 — hardening, design lint in error mode, presenter and docs

- **Performance.** The QR library loads only with the laptop presenter panel. The Supabase client loads on demand, and runtime zod parses of content are removed. The splash renders before hydration, so its headline is in the HTML; returning users are still redirected to Home. Numbers and open gaps are in PROGRESS.md. The 180 KB budget is not met.
- **One place for literal brand colours.** `src/lib/brand-colors.ts` holds the few literal values that Tailwind tokens cannot reach: the manifest, theme colour, Open Graph images, the QR code and the confetti palette. It mirrors the tokens in `globals.css`, so keep the two in step.
- **Design lint in error mode.** `src/test/design-lint.test.ts` fails the check on any violation. Exemptions are narrow, and each has a reason in the file: brand constants, illustration artwork, the share image (satori cannot render React components), lesson content (rendered through `emo()`), and fictional partner data. Passion One is allowed only for the splash, not-found, error, the Kiwi Party header, the chart card and the logo wordmark.
- **Partner page.** The partner heading uses the neutral ink colour, not the partner brand colour (D24). The brand colour field is removed from the partner data, because nothing displays it.
- **Presenter.** A dark star-field replaces the aurora background, and the panel sits above it. The panel links to the fidelity board, which `npm run fidelity` generates and `npm run fidelity:publish` copies to `public/fidelity/`. Screens not yet captured show a placeholder.
- **Legacy removed.** The lime button, glass, aurora background, the unused dialog and sheet components, and the old dev kitchen sink. Error and not-found use `FzButton`.
- **About.** Credits list Fluent Emoji (MIT), the reference-screenshot permission and the font licences, with a link to the fidelity board.
- **Not done in this phase.** The engine console layout was not re-skinned to §14. The streak share screen is still missing. INP and visual baselines are not measured. The reviewer pass is not run. The full e2e suite runs at the end of the session, and CI runs it on this PR.

## ADR-053: Phase 9 finish — performance measured, visual baselines in the Linux container, budgets reported honestly

- **Measure what the spec names, on the spec's routes.** Lighthouse CI (`lighthouserc.json`) audits `/home`, `/academy` (the target of `/learn`) and `/lesson/welcome-to-finanz`, with a learner seeded on the device. All three meet the performance, LCP, CLS and TBT targets. INP is measured with the web-vitals library in Playwright (`e2e/vitals.spec.ts`).
- **The 180 KB initial JavaScript budget is not met (277 KB cold).** The framework accounts for most of it (React DOM, the Next.js client runtime, motion). Reaching the budget means replacing React or Next.js, which spec §1.1 rules out. The gap is recorded in PROGRESS.md and needs a decision on the budget.
- **Visual baselines are Linux images, generated in the official Playwright container** (`mcr.microsoft.com/playwright:v1.66.0-noble`), so they match CI. The spec skips on other platforms rather than comparing against the wrong images. A second run in compare mode passed, so the baselines are stable.
- **Lesson card change:** the outgoing card leaves in 110 ms and the incoming card arrives in 220 ms (sequential, `mode="wait"`). Reduced motion keeps a 150 ms fade. The spec gives one 220 ms figure without saying how the two halves split; this split keeps the change readable without overlapping cards.
- **Streak screen:** the Home streak tile opens a sheet instead of linking to Profile. The presenter reaches it with `/home?streak=1`. The earlier link to Profile moved to the sheet's share action.
- **Passion One allowlist** now also names the engine console and About (spec §14). Both are display moments the spec names.
- **WebKit iPhone 14 is an opt-in project** (`E2E_WEBKIT=1`), so the default CI run stays fast. The spec's full run includes it.
- **Reviewer fidelity pass not run.** The spec asks for a subagent that never saw the build. Subagents run only on an explicit request, so the scores remain self-scores.

## ADR-054: Completion round — the bundle budget, motion gaps, news and the open decisions

- **Toasts load on demand.** `showToast` raises an event; the lazy toaster loads sonner on the first toast and flushes queued messages after the viewport mounts. This keeps the library out of the first page load without changing how toasts look.
- **The lesson catalogue has an id list.** `ids.ts` lets the journey logic (on Home) check lesson existence without loading any lesson body. A test keeps the list equal to `LESSONS`.
- **Motion budget.** The spec's motion table stays. The budget is not met, and the measured composition is in PROGRESS.md. Removing motion from Home is the only lever large enough to approach 180 KB, and it conflicts with §11, so it is left to the owner.
- **News are sourced, not written from memory.** Each new fact has an official URL or a dated report in `facts.ts`, and the article repeats only that number.
- **Passion One is not split into per-screen font instances.** Preloading is off, so the browser downloads the face only where text uses it. A per-screen instance would add wrappers to every display moment for no measured gain.
- **Visual tests use reduced motion.** A screenshot must show the settled screen; the motion itself is tested by the e2e suite.
- **Decisions needed from the owner:** the bundle budget (keep motion with a revised budget, or drop motion from Home); whether a reviewer subagent may run for the fidelity pass; and approval for the database migration that the +50 kiwis reward needs.

## ADR-055: The owner revises the Home JavaScript budget, and the fidelity review is run

- **Budget.** The spec's 180 KB gzipped budget for initial JavaScript on /home is not reachable on React 19 with the Next.js App Router, because React and the Next.js client are about 147 KB before any app code. Motion adds about 52 KB. The owner chose a revised budget of about 250 KB. The measured figure is 258.8 KB, so the enforced budget is **265 KB**, with headroom for build-to-build variation of a few KB. The gap to 250 is about 9 KB, all of it the class-merge helper (tailwind-merge). Removing it risks silent class conflicts across 21 files, so it stays. The budget is asserted in `e2e/bundle.spec.ts`, and the Lighthouse CI warning matches it.
- **Fidelity review.** The owner chose to run the reviewer that the spec requires (§1.2.1), a fresh reviewer that sees only the seventeen side-by-side images and spec Parts 5 to 9. Its scores and mismatches are in PROGRESS.md. Many mismatches are the deltas already logged (D13 splash claim, D16 journey art, D17 emoji substitutions, D18 photo panel), and those stay. The real gaps that could be closed in this round were closed (see PROGRESS.md).
- **Top bar.** Per §8.4 the top bar appears on Home, Academy, News and Shop only. Other learner screens have their own headers.
- **Card helper.** The card tests step forward by waiting for the heading to change after each tap. The card change animates, so a second tap could land on the leaving card's button and skip a card.
- **Database.** The +50 kiwis reward is migration 0017, applied to the live project after tests (`supabase/tests/path-reward.test.ts`).

P04 sample first-run decision and data boundaries are recorded in docs/radar/DECISIONS.md.

P05 temporary course state and lab clock decisions are in docs/radar/DECISIONS.md.

P06 fictional sharing and evidence assumptions are in docs/radar/DECISIONS.md.

P07 synthetic record and duplicate handling decisions are in docs/radar/DECISIONS.md.

P08 accounting and projection assumptions are in docs/radar/DECISIONS.md.

P09 lab evidence and ranking decisions are in docs/radar/DECISIONS.md.

P10 read state, sample clock and delivery decisions are in docs/radar/DECISIONS.md.

## Radar P11 · Kiwi

Kiwi uses a fixed local topic catalogue and scoped record calculations. A call demo never requests microphone access. Opening a destination does not authorize an action.

## Radar P12 · Personal spaces and automations

Use versioned, allowlisted rules. The clock evaluates at 09:00 market time for at most seven simulated dates. Standalone history is per tab, lab state stays in memory. Rule examples use separate synthetic inputs and check source availability. No external scheduler, contact, bank operation or actual mobile notification.

## Radar P13 · Bills and protection

Keep reviewed utility and cover documents separate from wallet transactions. Corrected the Italian wallet premium from EUR 480 to EUR 486. The standalone motor example starts at EUR 520 with 88 days remaining. No double counting. Records and receipts expire on reload. Callback states are local.

## Radar P14 · Debt, tax and pension

Model only fictional loan and pension inputs. The 730 example is tied to 2026. No payment, refund or tax filing. The 40% marker is a demo control. Unknown rates do not imply zero interest.

## Radar P15 · Investi portfolio

Keep paper cash separate from the wallet. Use millionths of units, round lots in minor currency units, include fees in basis and reverse by ledger ID. Never synthesize broker performance or blend currencies. No order API or external calls.
