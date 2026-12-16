# P04 · acquisition, first launch and identity (first slice)

## Audit against the brief

| Brief item                                                                                                      | State before this slice                           | This slice                                                                                              |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| A newcomer sees useful content in at most three purposeful taps, with a sample and no typing or bank connection | The questionnaire took 6+ taps before any content | **Done:** "Show me a sample lesson first" on the first screen. Start, then sample: two taps.            |
| The sample option asks for nothing personal first                                                               | Age was asked on step 5                           | **Done** (checked). The sample route does not ask for age or any detail.                                |
| India first-job problem choices (salary, first SIP, suspicious message, repayments)                             | Generic goal list                                 | **Not done.** The goal list maps onto stored goal values, and the India wording needs a content review. |
| Assistant naming (Kiwi, Fin, Zeno, custom)                                                                      | Not built                                         | **Not done** (P04 follow-up).                                                                           |
| Skip and return; resume the right state                                                                         | Partly (the flow persists its answers)            | **Not checked.**                                                                                        |
| Screen-reader announcements, long names and punctuation, identity changes                                       | Not checked                                       | **Not done**                                                                                            |
| Measure the full path separately from required consent steps                                                    | Not measured                                      | **Not done**                                                                                            |

## Decision

- **D-018 · The sample lesson is a shortcut, not a replacement for onboarding.** Lessons do not need onboarding, and
  the sample collects nothing personal. So the sample can be offered first. The questionnaire stays available for the
  learner who wants the plan.

## Evidence

| Check                                                                | Where                   | Result                     |
| -------------------------------------------------------------------- | ----------------------- | -------------------------- |
| From `/start` on an empty browser, one tap reaches the sample lesson | `e2e/first-run.spec.ts` | Passed, mobile and desktop |
| The sample option asks for no age and shows no input first           | same                    | Passed, mobile and desktop |

## Open items

See the To-do-later section of `PROGRESS.md`.
