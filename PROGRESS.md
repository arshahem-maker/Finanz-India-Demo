# Finanz Radar v100 · progress

Single current progress index. Each phase's full evidence lives in its PR and in `docs/radar/`.

- Live site: https://finanz-india-demo.vercel.app
- Repository: https://github.com/arshahem-maker/Finanz-India-Demo
- Brief: `MASTER_PROMPT.md` (older product spec, still in Git) and the Radar v100 execution brief kept outside Git.
- Machine-readable mirror: `docs/radar/progress.json`.
- Detailed indexes: `docs/radar/STATUS.md`, `docs/radar/TESTS.md`, `docs/radar/DECISIONS.md`, `docs/PROGRESS.md` (legacy app log).

Last updated: 16 December 2026.

## Where we are

**P05 first increment shipped in #117 at 09631c8. P00 lab isolation shipped in #118 at ee960a7. P01 integrity follow-up is under review. P01–P05 have remaining work before P06.**

## Radar programme

| Phase   | Scope                                                                          | State                                                                                                | PRs / merge                             |
| ------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- | --------------------------------------- |
| P00     | Baseline, release identity, smoke check                                        | Merged, partial                                                                                      | #109, #118 · `ee960a7`                  |
| P01     | Progress, rewards, erasure, queues, purchases, two tabs, cloud-boundary checks | Released. Migrations `0018`, `0019` applied to production. Hosted staging run still open.            | #110, #111, #112 · `35dc952`, `075d194` |
| P02     | Design system and shell                                                        | Partial: segmented control, shell checks, per-tab scroll. Visual comparison pending.                 | #113, #114 · `02371a2`, `3189bcf`       |
| P03     | Experiment workbench and fixture clock                                         | First slice released: scenario model, public presets, `/lab/it`, `/lab/in`. Most switches not built. | #115 · `ae6b3c3`                        |
| P04     | Acquisition, first launch and identity                                         | First slice released: sample-lesson shortcut, first-run checks                                       | PR #116                                 |
| P05     | Academy, home path, streaks and unlock                                         | First slice: lesson resume, Radar unlock rule (flag off), fraud path without hearts stop             | PR #117 · `09631c8`                     |
| P06–P20 | See the brief                                                                  | Not started                                                                                          | —                                       |

Production deployments: each merge has its own `READY` deployment, recorded in the private release ledger and on each PR.

## Production state

- Production runs the last merged `main`.
- Database migrations applied: `0001` to `0019` (the last two on 16 December, with the owner's authorization).
- Feature flags: P01 removes the two-step purchase fallback. An explicit `RADAR_ATOMIC_SHOP=false` pauses purchases. `NEXT_PUBLIC_RADAR_UNLOCK` defaults off and is enabled in cloud-boundary tests.

## Legacy app phases (before the Radar rebuild)

These phases came from the original app plan. The Radar programme now sets the order of work. Items that are still
wanted are listed under "To do later".

| Phase                                                             | Status                                           |
| ----------------------------------------------------------------- | ------------------------------------------------ |
| 0–4                                                               | Done and verified on production                  |
| 5 Offer, handoff, partner simulator, signed postback, done screen | Not done. Superseded in part by Radar P16.       |
| 6 Lesson content, stories, tools, Ask, profile, privacy           | Partly done. Radar P05 to P12 cover the content. |
| 7 Finanz Engine India console                                     | Not done. Radar P18 covers it.                   |
| 8 Polish, Lighthouse, axe, reduced motion                         | Partly done. Radar P19 covers it.                |
| 9 Hardening and handover                                          | Not done. Radar P19 and P20 cover it.            |
| 10 Bonus                                                          | Not started. Optional.                           |

## To do later

Everything below is not done. Each item is tied to the phase that owns it.

**Blocked on someone else**

- Private image comparison remains open. Interactive measurements are recorded in docs/radar/parity.json.
- Decision: the email upgrade of anonymous sessions, with consent wording and sign-off (P01 D-013, and P04 identity).
- Decision: which Supabase project to use for a staging concurrency run (P01).

**P00 (baseline)**

- See [reference evidence and ownership](docs/radar/PARITY.md). Full image comparison remains open. Both local and cloud-boundary lab suites are required by CI.

**P01 (progress, rewards, erasure)**

- Hosted staging concurrency run (the local Postgres 17 run and cloud-boundary checks are done).
- Email upgrade of the anonymous session, and linking of work started before an account existed (D-010, D-013).
- Purchase route tested through PGlite. A hosted staging smoke test remains open.

**P02 (shell and design system)**

- Reference tokens derived from measured screens.
- One back action per layer (needs a sub-flow, P04 onward).
- Timer checks across route changes (P19).
- Variant-aware tab order (P03 variants).
- Screenshot comparison against the reference (§5 of the brief).

**P03 (lab)**

- Most switches: tax A and B, simple and full Radar, profile modes, Radar alone or with check-up, drawer samples, call and funnel switches, replay controls.
- Navigators, tutorial and first-run replay.
- Interaction census of every control.
- Narrow-screen layout of the panel and drawer.
- LATAM and US simulations.

**P04 (acquisition and identity)**

- India first-job problem choices (salary, first SIP, suspicious message, repayments) with a content review of the wording.
- Assistant naming (Kiwi, Fin, Zeno, custom).
- Skip and return, and resuming the right state.
- Screen-reader announcements, long names and punctuation, identity changes.
- Measure the full path separately from required consent steps.

**P05 (first slice only) and P06 to P20 (not started)**

- P05 open: winding path map with locked and mystery states, the numbered Italian map (to 22), reviewed content for placeholder nodes, streak and midnight checks, offline replay, underage and unknown-status runs, shield path hearts test.

- All later phases as set in the brief, starting with P06 (Radar).

**Legacy app phases**

- Phase 5 offer and partner handoff, including the signed postback and the done screen (Radar P16 covers the partner journeys).
- Phase 7 Finanz Engine console (Radar P18).
- Phase 8 and 9 polish, accessibility and handover (Radar P19 and P20).
- Phase 10 optional bonus content.
