# Finanz India: progress

Live: https://finanz-india-demo.vercel.app
Repo: https://github.com/arshahem-maker/Finanz-India-Demo
Spec: [MASTER_PROMPT.md](MASTER_PROMPT.md). Detailed phase log: [docs/PROGRESS.md](docs/PROGRESS.md). Decisions: [docs/DECISIONS.md](docs/DECISIONS.md).

Last updated: 12 Dec 2026.

## Where we are

**Current stage: Phase 4 is done and verified on production. Next: Phase 5 (offer, handoff, partner simulator, signed postback, done screen).**

Phases 0 to 4 are merged to `main`. Each has passed CI, and the cloud-facing parts have been checked against the live site.

## Phase status

| Phase | What it covers                                                                    | Status                       | PRs        |
| ----- | --------------------------------------------------------------------------------- | ---------------------------- | ---------- |
| 0     | Preflight, scaffold, tooling, CI                                                  | Done                         | #1         |
| 1     | Supabase schema, RLS, anonymous auth, health and keep-alive routes, Vercel deploy | Done, verified on production | #2, #3     |
| 2     | Design tokens, brand components, presenter shell, app chrome, 404, kitchen sink   | Done                         | #4         |
| 3     | Onboarding, Home, local-first store, sync with backoff, sync route                | Done, verified on production | #5, #6, #7 |
| 4     | Lesson engine, showcase lesson, gamification, lesson completion route             | Done, verified on production | #10        |
| 5     | Offer, consent handoff, partner simulator, signed postback, done screen           | Next                         |            |
| 6     | All lesson content, stories, tools, Ask, Profile, Privacy                         | Not started                  |            |
| 7     | Finanz Engine India console                                                       | Not started                  |            |
| 8     | Polish, Lighthouse, axe, reduced-motion pass                                      | Not started                  |            |
| 9     | Hardening, security review, independent review, deck kit                          | Not started                  |            |
| 10    | Bonus: promo film, listen mode, README visuals                                    | Optional                     |            |

Also merged: #8 (editor warnings in the presenter and logo), #9 (this file).

## What works now

- Anonymous sign-in on first load. No login wall.
- Onboarding (`/start`), in about 4 seconds, saved to the database.
- Home (`/home`): greeting, journey card with real lesson progress, payday countdown, readiness meter, myth card.
- Lessons (`/lesson/sip-habit-not-hype` and `/lesson/sip-first-checklist`): eight card types, hearts, the out-of-hearts state, and results with accuracy and kiwis.
- The completion route recomputes correctness, kiwis, hearts and the streak on the server. Verified on production: the lesson progress, quiz answers and kiwis were all written.
- Sync queue with retry. If the stored session is rejected, a fresh anonymous session is created and the queue is retried.
- Health check (`/api/health`) and daily keep-alive cron (`/api/cron/keepalive`).
- Presenter view on laptops: 390×844 phone frame, seven-step panel, QR code, keyboard shortcuts.
- Checks in CI: 66 unit tests (SIP maths, gamification, content, compliance, personalisation, readiness, dates, money), 12 database checks, 4 end-to-end specs on mobile and desktop, and a contrast check on 13 colour pairs.

## Phase 4: checklist

- [x] Lesson player: intro, concept, slider, quiz, poll, myth/fact, checklist, summary
- [x] Hearts: a wrong quiz answer costs one heart, refills every 30 minutes
- [x] Showcase lesson `sip-habit-not-hype`, copy as in spec §9.3
- [x] Lesson `sip-first-checklist`
- [x] Results screen with accuracy and kiwis
- [x] `POST /api/lessons/complete` recomputes rewards on the server; `path_completed` is written only when a path is finished
- [x] SIP maths and gamification rules, unit-tested
- [x] e2e: a wrong answer costs a heart (mobile and desktop)
- [ ] Animation check at 60 fps on a mid-range profile (not measured yet)

## Things to do later

Open items, carried forward. They are not blockers for Phase 5 unless noted.

**Before Phase 5 (the demo checkpoint)**

- [ ] Phase 5 includes the production smoke test (`e2e/prod-smoke.spec.ts`), which has not been written yet.
- [ ] After Phase 5: send the production URL to the user with a five-line status.
- [ ] Partner names: Peepal Invest and Nilgiri Markets were checked with one web search each, and no clash surfaced. Kesar Bank was swapped for Tulsi Bank (ADR-016).

**Known weaknesses to fix**

- [ ] Lesson completion is posted directly, not queued. If the device is offline when a lesson finishes, the server never gets the completion. Queue it like onboarding.
- [ ] Wrong-answer hearts are verified in unit tests and in the completion route, but a cloud run with a wrong answer has not been checked against production.
- [ ] `/api/sync` adds welcome kiwis with a read-then-write, which can race. Use an atomic database update instead.
- [ ] `/api/sync` is not idempotent per action id. A resent batch could double-apply. Track processed action ids.
- [ ] Reduced motion has not been tested with an emulated browser setting (`prefers-reduced-motion`).
- [ ] `cacheComponents` is still on from the scaffold (ADR-006). Re-verify it once the auth flows are complete.
- [ ] The shadcn default `AGENTS.md` from the scaffold is still in the repo. Decide whether to keep it.
- [ ] Readiness checklist input is hard-coded to 0 on Home. Store checklist answers from `sip-first-checklist`.
- [ ] The lesson player uses one attempt per quiz question. The spec's "retry until right" is not built.

**Content and features still stubbed**

- [ ] Story bubbles on Home show a placeholder message (Phase 6).
- [ ] Links to `/tools` (payday splitter) return 404 until Phase 6.
- [ ] Only two lessons exist. The SIP path needs five, so it cannot complete yet (ADR-022). The other sip-path lessons, and every other path, are Phase 6.
- [ ] The 60 fps check needs a mid-range device or a throttled CPU profile.
- [ ] Ask Finanz AI, Profile, Privacy centre, kiwi shop (Phase 6).
- [ ] Finanz Engine console `/engine` (Phase 7).

**Decisions waiting on you**

- [ ] Optional Gemini key for smarter Ask answers (spec Part 15.3). Ask once, or skip.
- [ ] A Semgrep login is optional. HawkScan is skipped unless Docker and a key are available (Part 2B.1). Confirm in Phase 9.
- [ ] Deck kit: Arsh's deck is due the same day (spec Phase 9). Confirm the slide template.

**Phase 9 and later**

- [ ] Security headers and rate limits on the API routes.
- [ ] Independent review of the live URL by a fresh subagent.
- [ ] Final report (spec Part 18).
- [ ] Remind Arsh: upgrade Next.js after the 15 Dec 2026 security release, and keep the cron so Supabase does not pause.
