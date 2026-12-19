# Finanz Radar v100 · progress

Single current progress index. Each phase's full evidence lives in its PR and in `docs/radar/`.

- Live site: https://finanz-india-demo.vercel.app
- Repository: https://github.com/arshahem-maker/Finanz-India-Demo
- Brief: `MASTER_PROMPT.md` (older product spec, still in Git) and the Radar v100 execution brief kept outside Git.
- Machine-readable mirror: `docs/radar/progress.json`.
- Detailed indexes: `docs/radar/STATUS.md`, `docs/radar/TESTS.md`, `docs/radar/DECISIONS.md`, `docs/PROGRESS.md` (legacy app log).

Last updated: 19 December 2026.

## Where we are

**P05 first increment shipped in #117 at 09631c8. P00 lab isolation shipped in #118 at ee960a7. P01 recovery shipped in #119 at 83464f2. P02 native shell and Home repair released in #120 and #121. P03 workbench released in #122. P04 sample onboarding released in #123. P05 sample courses released in #124. P06 Radar released in #125. P07 connections released in #126. P08 wallet released in #127. P09 recommendation workbench released in #128. P10 feed released in #129. P11 Kiwi released in #130. P12 Personal spaces and automations released in #131. P13 Bills and protection released in #132. P14 Debt, tax and pension released in #133. P15 Investi portfolio in review.**

## Radar programme

| Phase   | Scope                                                                          | State                                                                                       | PRs / merge                    |
| ------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- | ------------------------------ |
| P00     | Baseline, release identity, smoke check                                        | Merged, partial                                                                             | #109, #118 · `ee960a7`         |
| P01     | Progress, rewards, erasure, queues, purchases, two tabs, cloud-boundary checks | Released. Migrations `0018`, `0019` applied to production. Hosted staging run still open.   | #110–112, #119 · `83464f2`     |
| P02     | Design system and shell                                                        | Two sample routes, responsive device, variants and detail sheets. Full parity remains open. | #113–114, #120–121 · `c98c25d` |
| P03     | Experiment workbench and fixture clock                                         | Live phone and scenario controls released. Later product flows use sample previews.         | #115, #122 · `e979472`         |
| P04     | Acquisition, first launch and identity                                         | Sample shortcut, assistant naming, guest exercises and opt-in resume released.              | #116, #123 · `a82555c`         |
| P05     | Academy, home path, streaks and unlock                                         | Learner resume released. Sample courses, rewards and Radar activation released.             | #117, #124 · `d8935e2`         |
| P06     | Personal, family and group Radar                                               | Released, in-memory examples only                                                           | #125 · `53b4d23`               |
| P07     | Sample connections and financial records                                       | Released, synthetic sources                                                                 | #126 · `d1a7aed`               |
| P08     | Wallet, budget, projection and dry runs                                        | Released, synthetic data                                                                    | #127 · `429a464`               |
| P09     | Recommendation bank, routing and actions                                       | Released, lab scenarios                                                                     | #128 · `e1e8712`               |
| P10     | Shared feed, news and notifications                                            | Released, sample notifications                                                              | #129 · `8df3c81`               |
| P11     | Kiwi                                                                           | Released, simulation                                                                        | #130 · `bc1f0b3`               |
| P12     | Personal spaces and automations                                                | Released, simulation                                                                        | #131 · `6ee792c`               |
| P13     | Bills and protection                                                           | Released, simulation                                                                        | #132 · `b99c077`               |
| P14     | Debt, tax and pension                                                          | Released, simulation                                                                        | #133 · `b77b31b`               |
| P15     | Investi portfolio                                                              | In review                                                                                   | —                              |
| P16–P20 | See the brief                                                                  | Not started                                                                                 | —                              |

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

- Timer checks across route changes (P19).
- Screenshot comparison against the reference (§5 of the brief).

**P03 (lab)**

- Replace scenario previews with the destination journeys in P04 through P16.
- Recommendation, feed and Kiwi artwork comparison remains open.

**P04 through P07**

- P04 wording and manual screen reader review. P11 specialist links for drafts in P12 to P16.
- P05 editorial comparison of Italian and Indian exercises. Existing full India cards stay on the learner routes until cutover.
- P06 full visual comparison and integration with P09 recommendation decisions.
- P07 source membership comparison, downstream product journeys, and communications in P12.
- P08 specialist detail, visual comparison and payday rehearsal remain open. P09 starts recommendation decisions.

**Legacy app phases**

- Phase 5 offer and partner handoff, including the signed postback and the done screen (Radar P16 covers the partner journeys).
- Phase 7 Finanz Engine console (Radar P18).
- Phase 8 and 9 polish, accessibility and handover (Radar P19 and P20).
- Phase 10 optional bonus content.
