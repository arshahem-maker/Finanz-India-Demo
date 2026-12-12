# Progress log

Repo: https://github.com/arshahem-maker/Finanz-India-Demo
Production URL: https://finanz-india-demo.vercel.app (placeholder page; health at /api/health)

| Phase                                            | Status                | Branch / PR               |
| ------------------------------------------------ | --------------------- | ------------------------- |
| 0 · Preflight and scaffold                       | Done, merged (#1)     | `phase-0-scaffold`        |
| 1 · Backend foundation                           | Done, merged (#2)     | `phase-1-backend`         |
| 2 · Design system and shell                      | Done, merged (#4)     | `phase-2-design-system`   |
| 3 · Onboarding, Home, store and sync             | Done, merged (#5, #6) | `phase-3-onboarding-home` |
| 4 · Lesson engine and showcase lesson            | Done, merged (#10, #11) | `phase-4-lessons`         |
| 5 · Offer, handoff, partner sim, postback, done  | In progress           | `phase-5-offer-consent`   |
| 6 · All content, Tools, Ask, Profile and Privacy | Not started           |                           |
| 7 · Finanz Engine India console                  | Not started           |                           |
| 8 · Polish                                       | Not started           |                           |
| 9 · Hardening and handover                       | Not started           |                           |
| 10 · Bonus (optional)                            | Not started           |                           |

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

## Phase 5 · Offer, handoff, partner sim, postback, done (in progress)

Done on `phase-5-offer-consent` (not merged):

- Route folders were created with literal backslashes (`\[ref\]`). Renamed to real dynamic segments. The build failed on this, and it is now green.
- `POST /api/partner/postback` verifies an HMAC-SHA256 signature with `PARTNER_WEBHOOK_SECRET` (503 if unset, 403 on a bad signature, 5-minute freshness window). It looks the lead up by `ref_code`, checks the partner, and uses `canTransition`. Repeats are no-ops. Each change writes a `lead_events` row.
- `POST /api/simulator/partner-event` is the simulated partner. It checks the caller owns the lead, signs server-side, and forwards to the postback handler. The browser never sees the webhook secret. The offer, handoff and partner pages now use it. The old unsigned calls are gone.
- The partner page shows a visible error when the postback fails. It used to fail silently.
- Fixed zod v4 typing (`err.issues`, two-argument `z.record`) and the `refCode` definite-assignment error.
- Added the shadcn `card` primitive (imported by the Phase 5 pages, never installed).

Gate results (local):

- `npm run check`: lint, typecheck, 66 unit tests and contrast all pass.
- `npm run build`: passes.
- `e2e/journey.spec.ts`: 12 of 38 pass; 26 fail. The spec was written before the UI, so it expects copy that does not exist ("Learn, compare & invest", "Start learning", "Proceed") and numeric lesson ids. It must be rewritten against the real screens. Not yet green.

Live (production, before this branch merges):

- `/` 200, `/api/health` `{"ok":true,"db":"up","mode":"cloud"}`, `/start` 200, `/engine` 404 (Phase 7).
- `PARTNER_WEBHOOK_SECRET` is set on Vercel production.

Open for Phase 5 acceptance:

- Rewrite `e2e/journey.spec.ts` against the real copy and routes, then get it green on mobile and desktop.
- Not yet verified: `/done/[ref]` timeline and `.ics`, `demo.seedTo` in e2e, and a prod smoke run after merge.
- After merge: send the production URL with a 5-line status (Phase 5 checkpoint).
