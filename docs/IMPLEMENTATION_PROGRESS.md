> Historical snapshot. Use the [current Radar release index](../PROGRESS.md) for phase status, deployment and open work.

# India implementation progress

Working baseline c5d17ab. The current master prompt and plan are in the Codex outputs/Finanz-India-Plan folder. Migrations 0006 to 0016 were applied to the live Supabase project after explicit approval (13 Dec 2026); advisors show no ERROR findings. Application changes ship in the pull request that follows this note. Root PROGRESS.md describes an older development phase and should not be used as current status.

## Repair register

- 01 done. Home, Learn and the profile all use one current path: the learner's own switch, or the goal's path. Learn lists the current path first and labels it. The profile has a "Current path" switch (src/lib/learning-journey.ts, with tests).
- 02 done. The full five-lesson route from an unseeded device is covered by e2e/full-learning-path.spec.ts, which checks each card, the checklist and the saved state.
- 03 done. Checklist items are required and stored by the completion function (migration 0007, lesson_checklist_items). The route rejects an unreviewed checklist.
- 04 done. The completion route requires every quiz answer, every required poll and every checklist item. Quizless lessons score null. Covered by the full-path e2e test.
- 05 partial. Every statistic in the lesson copy traces to the facts register or is labelled an illustration (ADR-039, audited 13 Dec 2026). Open: the editorial read of every screen needs a person.
- 06 done. Credit offers stay closed in the client and on the server until a written product policy exists (ADR-038). Qualification is derived from verified path progress.
- 07 done. Simulated sharing is off. Consent is bound to the user and partner. Referral creation and status changes are atomic. The acknowledgement is truthful: "Demo account activated" with "Simulated in this demo: no real account was opened". The timeline labels stay as they are, under that sentence (decision recorded here).
- 08 done. Migrations 0006 to 0016 are applied. The legacy functions are revoked. The engine reads suppressed aggregates only. The daily series is withheld from the public engine by ADR-036 and ADR-040.
- 09 done as an aggregate-only console (ADR-040). The observed view shows suppressed KPIs, the funnel, the 12-month forecast, the daily chart in the cohort view, and a live label. The leads table, the ready-for-investing segment and top lessons are withdrawn from the public engine by decision; the synthetic cohort is off by default.
- 10 done. README updated for the atomic writes and the engine functions. The demo script (docs/DEMO_SCRIPT.md) is the walkthrough for reviewers.
- 11 done at unit level. Queued work keeps its operation id and sends only for its own session; unknown-owner work stays unbound; erasure seals both queues first and unseals if the erase fails (src/lib/store/sync.ts, lesson-sync.ts). Offline end-to-end tests cannot run in CI, which uses local mode; cloud sync is covered by unit tests and the production smoke test.
- 12 done. Lesson, practice, onboarding, lead creation, the postback and exercises each call one atomic server function (migrations 0007, 0009, 0012, 0013, 0015). Idempotent retries and state transitions are tested on PGlite (supabase/tests/atomic-referrals.test.ts). Real concurrency needs a live database and is not run in CI.
- 13 done. Practice, exercise, onboarding attribution, and the retention and engine aggregates use atomic functions and suppressed outputs (migrations 0012 to 0016). The retention definitions are tested (supabase/tests/retention*.test.ts).
- 14 done. Erasure seals the queues before the request, clears local data only after the server confirms, and resumes queued work if the request fails. Retention rules are tested in supabase/tests/retention.test.ts and retention-cohorts.test.ts.
- 15 done. Reviewed hearts, kiwis, streak and practice rules. One fix: a stored streak day after today (clock moved back) reset the streak on the device, while the server kept it. The device now keeps it too, with a test (src/lib/gamification.ts). Hearts, kiwis and the freeze rule match the server functions.
- 16 done. Ask refuses a question that names a provider or promises a return, with no sources (src/lib/ask.ts, with tests).
- 17 done. The four tools match spec 8.9: the SIP calculator with its calendar link, the splitter with its presets and "Save as my plan", the emergency target and the credit readiness check. The spec has no share action for tools, so none is built. Tool logic is unit-tested, and the tools e2e tests cover the screens.
- 18 deferred until permitted partner contracts exist.

Batch verification so far. Typecheck passed. Targeted unit and database tests passed, 96 tests in four files. The simulator no longer asks for an OTP and now explicitly states that no real verification or SIP occurs. E2E expectations were updated but have not yet been rerun. Next check is local browser testing, then complete the full journey, secure referral and analytics contracts.

Second batch verification. Typecheck and lint passed after the payday rehearsal and simulator changes. Browser and end-to-end checks remain.

Latest batch. The full check passed 232 tests before the newest queue and aggregate changes. The previous full browser run used old Engine expectations and had 107 pass, 8 fail and 5 skip; those expectations have since been replaced and must be rerun against a fresh build. Migrations 0006–0008 are local only. Preview browser checks passed on mobile and desktop. No real partner events or production migration were run.

Latest verification. A fresh isolated local build passed after migrations 0006–0008, the queue and dashboard changes. Ten targeted browser checks passed on mobile and desktop emulation for onboarding, preview, Engine separation and the heart lesson. The new queue has three unit tests covering original, different and unknown session owners. The safe aggregate and atomic completion migrations pass PGlite tests. The full browser suite still needs a fresh rerun with revised Engine tests. No migration has been applied to a remote database.

## MASTER_PROMPT status (batches 1 to 2 checked against the code)

Batch 1, containment and content:
- 1.1 public engine: done. The route returns only the allowlisted schema in src/lib/engine-public.ts (strict; extra fields fail; empty cells fail). Tests in src/lib/engine-public.test.ts. Cohort and observed views are separate (ADR-040). The individual referral feed was removed by migration 0006.
- 1.2 SIP content: done for pause, redemption and cancellation wording (lessons, feedback and facts F-05). Open: review of nominee, AutoPay, Aadhaar, costs and risks against current primary sources; a human reviewer should confirm each high-stakes statement.
- 1.3 simulated partner and inputs: done. The partner simulator has only checkboxes (no PAN, OTP, bank or identity fields). Each simulated step is labelled. Credit acquisition is off (ADR-038).

Batch 2, one journey:
- 2.1 path selector: done (src/lib/learning-journey.ts; Home, Learn and profile share one current path).
- 2.2 onboarding and Home: partly done. Goal and stage share one view; name and income come later. Open: the resume and first-paint checks need a browser run.
- 2.3 two journeys: partly done. The seven-view preview (src/app/preview) runs unseeded. Open: the preview does not yet end in a fictional referral receipt.
- 2.4 payday rehearsal: done for the numbers (₹3,000 left, ₹2,000 short, ₹0 when paused after the repair), the units question and a blank challenge link (copy button, read-only fallback). The link carries no values (src/lib/tools.ts, tested).
- 2.5 calendar reminder: done behind the flag NEXT_PUBLIC_PAYDAY_REMINDER_ENABLED (off unless set). Month-end and leap-year cases are tested.
- 2.6 nested controls and accessibility: not verified in this pass. Needs the browser checks listed in Batch 5.

Batch 3, one trustworthy record:
- 3.1 readiness: done. The composite readiness module, the readiness field on engine leads, the ready-for-investing count and the recent-lead rows were removed from the engine model, the simulated cohort and the demo qualification payload. No composite score reaches the server or the screen. Tests updated.
- 3.3 offer eligibility: done for credit (fail closed; ADR-038).
- 3.4 consent and receipt: done for the demo. The receipt states the permitted fields and the fields actually sent as two separate facts, from the recorded consent (src/lib/receipt.ts, tested), and flags any field sent without permission. Cloud receipts show none because cloud responses do not return the consent record and cloud sharing is off.
- 3.5 migrations and retention: done. Migrations 0006 to 0016 applied. The persisted store is at version 1 with a migration that fills legacy checklists. Anonymous cleanup (migration 0010) removes only never-onboarded accounts with no lessons, events, consents or leads, untouched for 90 days. The store migration is the place to add any future field.
- 3.6 durable device queue: done for the demo. Pending lesson progress is scoped to its session, kept across reloads, retried with backoff, deduplicated by operation id, shown on Home as awaiting confirmation with a Retry control, and sealed during erasure. It is never shown as confirmed.
- 3.7 tools, Ask, shop, practice and profile: reviewed against the unit tests. Salary totals, SIP and rounding cases, 0% and negative returns, refill timing and IST streaks have tests. Export and erasure are covered by the e2e privacy tests.

Not started in this pass: Batch 4 (forecast view, organic acquisition model) and Batch 5 (full browser matrix at 320 to 430 px, 200% zoom, reduced motion, screenshots).

## MASTER_PROMPT Batch 4 status (Engine and growth evidence)

- 4.1 exclusive views: largely in place. The observed view and the simulated cohort are separate, the cohort is off by default (ADR-040), and the forecast is a separate panel. Open: a dedicated per-class label for guided preview and test traffic.
- 4.2 event definitions: done in SQL. Meaningful activity is a lesson, practice or exercise completion in the trailing 30 IST days, deduplicated by operation id. D1, D7 and D30 are exact-day returns among mature cohorts, with suppression (migrations 0014 and 0016; supabase/tests/retention*.test.ts).
- 4.3 people, applications and money: done for the console. Funnel conversions are computed only within one unit (src/lib/funnel-rates.ts, tested). 26 qualified people and 28 applications show as 1.08 applications per person, never as a percentage. Undefined rates display as unavailable. Illustrative value is shown separately from confirmed receipts, which stay at zero.
- 4.4 forecast: done. Editable downside, base and upside inputs, 12 monthly columns, earned and cash kept separate, reversals, and a summary with the 12-month result, the funding need, the first positive month or "none", and the cost per paid activation (src/lib/forecast.ts, tested). Each stream can be switched off independently. The panel is inside the presenter Engine, not the learner experience.
- 4.5 organic acquisition: done as arithmetic. Base 4,932 and stretch about 11,460 are tested. The summary shows the miss against 10,000, zero paid spend, and the assumed ₹112,000 labour per active learner (₹22.71 in the base case).
