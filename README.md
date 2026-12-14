# Finanz India (demo)

A case-study prototype of how Finanz could launch in India: an education app for first-salary Indians (21 to 27)
that earns from partners, never from learners. It is **not an official Finanz product**. Partners are fictional and labelled as such.

Live: https://finanz-india-demo.vercel.app (no sign-in needed)

## Screens

| Home | Lesson 1, chart card | Results | Streak |
| --- | --- | --- | --- |
| ![Home](docs/screenshots/home.png) | ![Lesson 1 chart](docs/screenshots/lesson-1-chart.png) | ![Results](docs/screenshots/results.png) | ![Streak](docs/screenshots/streak.png) |

The presenter panel on a laptop: ![Presenter](docs/screenshots/presenter.png)

The fidelity board compares every screen with Finanz’s own: [docs/fidelity/board.png](docs/fidelity/board.png).

## What it shows

1. **The learner app.** Onboarding in three questions, a personal Home, lessons with interactive cards and quizzes,
   stories, a glossary, four tools (SIP calculator, salary splitter, emergency fund, credit readiness), Finanz AI
   answers from the lessons, a profile and a privacy centre (download and erase).
2. **The partner journey.** A partner offer that unlocks after a learning path, a consent handoff (granular and
   unticked by default), a simulated partner KYC whose every step is a signed postback, and a done screen with the
   real timeline and a calendar file.
3. **The Finanz Engine · India console** at `/engine`. Aggregate only: funnel, revenue estimate in ₹ and €,
   audience, a leads table with reference codes only, and an assumptions drawer.
4. **Presenter mode** on a laptop: the app inside a phone frame, the seven journey steps, designer notes, a QR code,
   and a link to the **fidelity board** (`/fidelity/board.html`), which sets each screen beside Finanz’s reference.

## Run it locally

Requirements: Node 22 or 24 LTS, npm.

```bash
npm install
cp .env.example .env.local      # fill in the Supabase values, or use demo mode below
npm run dev                      # http://localhost:3000
```

**Demo mode.** Set `NEXT_PUBLIC_FORCE_LOCAL_MODE=true` to run with no cloud at all. Progress, leads and the
partner steps stay on the device, and a banner says so. The e2e suite runs in this mode.

## Commands

| Command | What it does |
| --- | --- |
| `npm run check` | Lint, typecheck, unit tests (content, compliance, maths, routes' helpers) and the contrast check |
| `npm run e2e` | Playwright: journey, onboarding, lessons, tools, Ask, profile, privacy, engine and the axe accessibility suite |
| `npm run content:check` | Lesson, story and glossary content tests |
| `npm run db:test` | Migration tests on a real Postgres engine (PGlite) |
| `npm run scan:leaks` | Secret scan of the staged diff. `node scripts/scan-leaks.mjs --history` scans every commit |
| `npm run fidelity` | Rebuilds `docs/fidelity/board.html` from `pairs.json` and the captured screens |
| `npm run fidelity:publish` | Same board, copied to `public/fidelity/` for the deployed site |
| `npm run fidelity:capture` | Captures the screens that need a flow (onboarding steps 6 and 7, the Lesson 1 chart) |
| `npm run fidelity:png` | Renders `docs/fidelity/board.png` |
| `npm run lhci` | Lighthouse CI: performance, LCP, CLS and TBT on three routes (`lighthouserc.json`) |
| `E2E_WEBKIT=1 npx playwright test --project=webkit-iphone` | WebKit iPhone 14 run (opt-in) |
| `npm run build` | Production build |

To run the cloud smoke test against a live URL: `BASE_URL=https://<your-url> npx playwright test e2e/prod-smoke.spec.ts`.
It creates real rows in the demo database, which is expected.

## Environment variables

See `.env.example`. Values are never committed.

| Variable | Used by | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | metadata | The public URL |
| `NEXT_PUBLIC_SUPABASE_URL` | server and browser | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | server and browser | Publishable key (`sb_publishable_…`) |
| `SUPABASE_SECRET_KEY` | server only | Admin key. Never prefixed `NEXT_PUBLIC_`. |
| `PARTNER_WEBHOOK_SECRET` | server only | Signs and verifies partner postbacks (32+ random bytes) |
| `CRON_SECRET` | server only | Bearer token for the daily keep-alive cron |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | server only | Optional. Without them, Finanz AI answers from retrieval only |
| `NEXT_PUBLIC_FORCE_LOCAL_MODE` | browser | `true` skips the cloud entirely |

## Architecture

- **Next.js 16** (App Router, TypeScript, Tailwind v4, `proxy.ts`), React 19, shadcn/ui, `motion` for animation.
- **Local-first state.** Zustand with persistence on the device. Cloud mode syncs to the server, which is authoritative
  for kiwis, hearts and lead status. Local demo mode runs the same lead rules on the device.
- **Supabase** (Postgres with row-level security, anonymous sign-in). Writes go through server routes that verify the
  session, then use the admin key. Clients read only their own rows.
- **Content as code.** Lessons, stories and the glossary live in typed TypeScript under `src/content/`, validated by
  zod and by the compliance checker. Every statistic cites an ID in the facts register (`src/content/facts.ts`).
- **Signed partner postbacks.** The partner simulator runs on the server and signs each step with HMAC-SHA256.
  The browser never holds the webhook secret.
- **Atomic learning writes.** Lesson completion, practice, onboarding, demo referrals, exercise activity and the
  daily AI allowance each run as one Postgres function (migrations 0007 to 0015). Each carries an operation id, so a
  retry returns the stored result instead of writing twice.
- **Engine aggregates.** `engine_safe_learning()` (migrations 0008, 0014, 0016) returns suppressed counts only, with a
  floor of five per number and suppression of any overlapping cohort that is too small. The legacy `engine_overview`
  and `engine_daily` functions are revoked from anonymous and signed-in users (migration 0006). See ADR-040.
- **Migrations.** Supabase migrations live in `supabase/migrations/` and are tested on PGlite by `npm run db:test`.
  Applying a migration to the live project is a separate, approved step.

```mermaid
flowchart LR
  subgraph Browser
    UI[Learner screens<br/>mobile 390 x 844]
    Store[(Zustand store<br/>on device)]
    UI <--> Store
  end
  subgraph Next[Next.js 16 routes]
    API[/api/lessons, /api/leads, /api/consents, /api/me/*/]
    Sim[/api/simulator/partner-event<br/>signs with HMAC/]
    Post[/api/partner/postback<br/>verifies signature/]
    Eng[/api/engine/overview/]
  end
  subgraph Supabase[Postgres + RLS]
    Rows[(profiles, user_stats,<br/>lesson_progress, leads, events)]
    Agg[engine_safe_learning<br/>suppressed counts, k >= 5]
  end
  Store -- sync queue --> API
  API -- admin client after session check --> Rows
  UI -- own rows under RLS --> Rows
  UI -- partner step --> Sim
  Sim --> Post
  Post -- lead event --> Rows
  Eng --> Agg
  Agg --> Rows
```

Decisions and their reasons are in `docs/DECISIONS.md`. The build log is `docs/PROGRESS.md`.

## Free-tier notes

- Supabase free tier: anonymous sign-ups are rate-limited per IP. Heavy testing from one network can hit the limit,
  and the app backs off and retries before it shows an error.
- Vercel Hobby: functions cold-start, so the first partner step can take a few seconds.
- A daily cron keeps the database awake (`vercel.json`).

## Compliance

Education only. No advice, no fund, stock, broker, bank or card names, no return promises, no live prices. Every
sponsored item is labelled, and partners are fictional. Optional consent is never pre-ticked, and income is never
shared with a partner. Data can be downloaded and erased from the privacy centre (DPDP).

## Demo script

See [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) for the two-minute walkthrough.

## Design system and credits

- Tokens live in `src/app/globals.css`. The design lint (`src/test/design-lint.test.ts`) runs in error mode: Passion One only in the named display moments, no literal colours outside tokens and `src/lib/brand-colors.ts`, and no raw emoji in JSX (use `<Emoji>`).
- Emoji are Microsoft Fluent Emoji (3D), used under the MIT licence and self-hosted in `public/emoji/`.
- Finanz reference screenshots are used with Finanz’s permission, only to compare fidelity.
- Fonts: Inter and Passion One (SIL Open Font License).
- The prototype is not an official Finanz release.
