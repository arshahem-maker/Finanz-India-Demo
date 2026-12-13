# Data dictionary

Written for: engineers and reviewers who need to know what each table holds and who can read it.

Access rules apply to every table. Row-level security is on. Clients read only their own rows where a policy allows it. Writes go through server routes that verify the session and then use the admin client. The secret key never reaches the browser.

| Table | Holds | Who can read it | Notes |
|---|---|---|---|
| profiles | Stage, goal, income band, name, payday, acquisition source, onboarding time | The owner | Income band is never shared with a partner. |
| user_stats | Kiwis, hearts, refill time, XP, streak, freezes | The owner | Server-authoritative. |
| lesson_progress | Completion, best, first and latest scores, attempts | The owner | First score is set once. |
| lesson_completion_operations | Idempotency record for each lesson completion | Service role only | Keyed by user and operation id. |
| lesson_checklist_items | Checklist item status by lesson, version and item | Service role only (written by the completion function) | Reviewed, skipped or not applicable. |
| quiz_answers | Question, choice and correctness | The owner | |
| practice_operations, exercise_operations, onboarding_operations | Idempotency records | Service role only | Exercise rows hold a completion marker, never salary or expense values. |
| events | Named activity events with a JSON property bag | Service role only | Analytics input. Props must not contain free text or contact fields. |
| ai_usage | Daily count of Finanz AI calls per user | Service role only | Incremented atomically. |
| consents | Append-only consent records: purpose, partner, granted, fields, notice version | The owner | Immutable once written. |
| leads | Referral reference, status, consent link, shared fields, request id | The owner; service role for transitions | Shared fields are recorded separately from permission. |
| lead_events | Status transitions with source | The owner | Source is app or partner postback. |
| partners, offers | Fictional partners and offers | Public read of active rows | Every partner is labelled fictional. |
| nudges | Reminder preferences | The owner | |
| shop_purchases | Cosmetic purchases | Service role only | Cosmetic only. |

## Public aggregates

The public Engine reads one function, `engine_safe_learning()`. It returns only the allowlisted fields in `src/lib/engine-public.ts`, with counts suppressed below five and overlapping cohorts withheld when a cell is too small. The response schema is strict, so an extra field fails the parse and the route returns an unavailable state.

## Retention

Anonymous accounts are removed only when they were never onboarded and have no lessons, events, consents or leads, and have been inactive for 90 days (migration 0010). Erasure from the learner's own profile removes that learner's rows and clears the device.

## Migrations applied to the live project

0001 to 0005 before this work. 0006 to 0016 on 13 December 2026, after explicit approval. Order matters: 0006 revokes legacy engine functions that older code called, so the application code that depends on the new functions must be deployed with them.
