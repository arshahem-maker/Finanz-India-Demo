# India implementation progress

Working baseline c5d17ab. The current master prompt and plan are in the Codex outputs/Finanz-India-Plan folder. Migrations 0006 to 0016 were applied to the live Supabase project after explicit approval (13 Dec 2026); advisors show no ERROR findings. Application changes ship in the pull request that follows this note. Root PROGRESS.md describes an older development phase and should not be used as current status.

## Repair register

- 01 done. Home, Learn and the profile all use one current path: the learner's own switch, or the goal's path. Learn lists the current path first and labels it. The profile has a "Current path" switch (src/lib/learning-journey.ts, with tests).
- 02 partial. An unseeded seven-view preview and a Home completion action work. The full five-lesson unseeded route needs dedicated E2E coverage and richer completion.
- 03 partial. Removed Home and new lead readiness scores. Quizless scores are null; checklist persistence remains.
- 04 partial. Server requires each quiz answer, quizless scores are null and atomic operations preserve first/latest scores for new records. Required non-quiz evidence and end-to-end coverage remain.
- 05 partial. Corrected pause and redemption text, checklist claims. Full content review remains.
- 06 partial. Credit offers fail closed in client and server, server derives qualification from verified path progress. Full product-specific policy remains.
- 07 partial. Simulated sharing is disabled and consent is bound to the user and partner. Referral creation is atomic (migration 0009; the leads route calls create_demo_referral) and status changes apply only on a verified simulator event (transition_demo_referral). Remaining: review of the acknowledgement copy.
- 08 partial. Migration 0006 revokes public legacy functions; 0008 supplies allowlisted suppressed learning aggregates. Daily remains withheld. Migration not applied remotely.
- 09 partial. Synthetic cohort is separate and off by default. Added editable 12-month forecast. Observed data has only suppressed, unclassified lesson events; full reporting remains.
- 10 pending. Documentation and walkthrough.
- 11 partial. Device queue retries stable operation IDs only for the original session and exposes pending work. Unknown-owner actions stay unbound; offline and deletion race E2E coverage remains.
- 12 mostly done. Lesson, practice, onboarding, lead creation and the partner postback each call one atomic server function (migrations 0007, 0009, 0012, 0015). Remaining: concurrency tests for the lead and postback paths.
- 13 mostly done. Practice, exercise, onboarding attribution and the retention and engine aggregates use atomic functions and suppressed outputs (migrations 0012 to 0016). Remaining: review of the retention definitions with the case brief.
- 14 partial. Reset clears only app storage and cancels queued requests. Retention and deletion race validation remain.
- 15 partial. Refill timer corrected and learning continues at zero hearts. Review other gamification remains.
- 16 done. Ask refuses a question that names a provider or promises a return, with no sources (src/lib/ask.ts, with tests).
- 17 partial. Payday rehearsal added to the existing splitter with ephemeral editable inputs, repair scenario and teach-back. Full tool review, share flow and interaction tests remain.
- 18 deferred until permitted partner contracts exist.

Batch verification so far. Typecheck passed. Targeted unit and database tests passed, 96 tests in four files. The simulator no longer asks for an OTP and now explicitly states that no real verification or SIP occurs. E2E expectations were updated but have not yet been rerun. Next check is local browser testing, then complete the full journey, secure referral and analytics contracts.

Second batch verification. Typecheck and lint passed after the payday rehearsal and simulator changes. Browser and end-to-end checks remain.

Latest batch. The full check passed 232 tests before the newest queue and aggregate changes. The previous full browser run used old Engine expectations and had 107 pass, 8 fail and 5 skip; those expectations have since been replaced and must be rerun against a fresh build. Migrations 0006–0008 are local only. Preview browser checks passed on mobile and desktop. No real partner events or production migration were run.

Latest verification. A fresh isolated local build passed after migrations 0006–0008, the queue and dashboard changes. Ten targeted browser checks passed on mobile and desktop emulation for onboarding, preview, Engine separation and the heart lesson. The new queue has three unit tests covering original, different and unknown session owners. The safe aggregate and atomic completion migrations pass PGlite tests. The full browser suite still needs a fresh rerun with revised Engine tests. No migration has been applied to a remote database.
