# Finanz India: progress

Live: https://finanz-india-demo.vercel.app
Repo: https://github.com/arshahem-maker/Finanz-India-Demo
Spec: [MASTER_PROMPT.md](MASTER_PROMPT.md). Detailed phase log: [docs/PROGRESS.md](docs/PROGRESS.md). Decisions: [docs/DECISIONS.md](docs/DECISIONS.md).

Last updated: 12 Dec 2026.

## Where we are

**Current stage: Phase 4 (lesson engine) is in progress.** Phases 0–3 are done and merged to `main`, and verified on production.

## Phase status

| Phase | What it covers                                                                    | Status                       | PRs        |
| ----- | --------------------------------------------------------------------------------- | ---------------------------- | ---------- |
| 0     | Preflight, scaffold, tooling, CI                                                  | Done                         | #1         |
| 1     | Supabase schema, RLS, anonymous auth, health and keep-alive routes, Vercel deploy | Done, verified on production | #2, #3     |
| 2     | Design tokens, brand components, presenter shell, app chrome, 404, kitchen sink   | Done                         | #4         |
| 3     | Onboarding, Home, local-first store, sync with backoff, sync route                | Done, verified on production | #5, #6, #7 |
| 4     | Lesson engine, showcase lesson, gamification, lesson completion route             | In progress                  |            |
| 5     | Offer, consent handoff, partner simulator, signed postback, done screen           | Not started                  |            |
| 6     | All lesson content, stories, tools, Ask, Profile, Privacy                         | Not started                  |            |
| 7     | Finanz Engine India console                                                       | Not started                  |            |
| 8     | Polish, Lighthouse, axe, reduced-motion pass                                      | Not started                  |            |
| 9     | Hardening, security review, independent review, deck kit                          | Not started                  |            |
| 10    | Bonus: promo film, listen mode, README visuals                                    | Optional                     |            |

Also merged: #8 (fixes for editor warnings in the presenter and logo).

## What works now

- Anonymous sign-in on first load. No login wall.
- Onboarding (`/start`), in about 4 seconds, with the answers saved to the database.
- Home (`/home`), with greeting, journey card, payday countdown, readiness meter, myth card.
- Sync queue with retry. If the stored session is rejected, a fresh anonymous session is created and the queue is retried.
- Health check (`/api/health`) and daily keep-alive cron (`/api/cron/keepalive`).
- Presenter view on laptops: 390×844 phone frame, seven-step panel, QR code, keyboard shortcuts.
- Checks: 36 unit tests, database checks (12), onboarding end-to-end spec (mobile and desktop), contrast check (13 pairs). All run in CI.

## Phase 4: what's left

- [ ] Lesson player: card types (intro, concept, slider, quiz, poll, myth/fact, checklist, summary)
- [ ] Hearts: a wrong quiz answer costs one heart; refill every 30 minutes
- [ ] Showcase lesson `sip-habit-not-hype`, exactly as in spec §9.3
- [ ] Lesson `sip-first-checklist`
- [ ] Results screen, with accuracy and kiwis
- [ ] `POST /api/lessons/complete`: the server recomputes rewards from the content, and writes `path_completed` events
- [ ] SIP maths (`lib/sip.ts`) and gamification rules (`lib/gamification.ts`), both unit-tested
- [ ] e2e: a wrong answer costs a heart
- [ ] Animation check at 60 fps on a mid-range profile

## Things to do later

Open items, carried forward. They are not blockers for the current phase unless noted.

**Before Phase 5 (the demo checkpoint)**

- [ ] Phase 5 includes the production smoke test (`e2e/prod-smoke.spec.ts`), which has not been written yet.
- [ ] After Phase 5: send the production URL to the user with a five-line status.
- [ ] Partner names: Peepal Invest and Nilgiri Markets are unchecked against real companies beyond a web search. Kesar Bank was swapped for Tulsi Bank (ADR-016).

**Known weaknesses to fix**

- [ ] `/api/sync` adds welcome kiwis with a read-then-write, which can race. Use an atomic database update instead.
- [ ] `/api/sync` is not idempotent per action id. A resent batch could double-apply. Track processed action ids.
- [ ] Reduced motion has not been tested with an emulated browser setting (`prefers-reduced-motion`).
- [ ] `cacheComponents` is still on from the scaffold (ADR-006). Re-verify it once the auth flows are complete.
- [ ] The shadcn default `AGENTS.md` from the scaffold is still in the repo. Decide whether to keep it.

**Content and features still stubbed**

- [ ] Story bubbles on Home show a placeholder message (Phase 6).
- [ ] Links to `/tools` (payday splitter) return 404 until Phase 6.
- [ ] Ask Finanz AI, Profile, Privacy centre, kiwi shop (Phase 6).
- [ ] Finanz Engine console `/engine` (Phase 7).
- [ ] Only the showcase lesson and the checklist lesson are planned for Phase 4. All other lessons are Phase 6.

**Decisions waiting on you**

- [ ] Optional Gemini key for smarter Ask answers (spec Part 15.3). Ask once, or skip.
- [ ] A Semgrep login is optional. HawkScan is skipped unless Docker and a key are available (Part 2B.1). Confirm in Phase 9.
- [ ] Deck kit: Arsh's deck is due the same day (spec Phase 9). Confirm the slide template.

**Phase 9 and later**

- [ ] Security headers and rate limits on the API routes.
- [ ] Independent review of the live URL by a fresh subagent.
- [ ] Final report (spec Part 18).
- [ ] Remind Arsh: upgrade Next.js after the 15 Dec 2026 security release, and keep the cron so Supabase does not pause.
