# Finanz Radar v100 · release status

Single current index for the rebuild programme. Machine-readable mirror: `docs/radar/progress.json`.
Authoritative per-phase evidence lives in each phase's pull request and in the release ledger kept outside Git.

## Phase state

| Phase   | Scope                                          | State                                               | Branch                            | PR                     |
| ------- | ---------------------------------------------- | --------------------------------------------------- | --------------------------------- | ---------------------- |
| P00     | Baseline, release identity and smoke harness   | Merged, partial (see open items in `progress.json`) | `radar/p00-reference-and-release` | #109 (merge `6d26229`) |
| P01     | Recover trust in progress, rewards and erasure | In progress, partial                                | `radar/p01-state-integrity`       | pending                |
| P02–P20 | See the brief                                  | Not started                                         | —                                 | —                      |

## Current flag state

No Radar feature flag exists yet. The live site serves the existing India experience. P00 added `/api/version`, which exposes the commit SHA and environment and nothing else. P01 changes behaviour that learners can see (path bonus, queue, export, erase messages) with no flag, because each change fixes an existing defect rather than adding a feature.

## P01 · what changed

- **Path bonus paid once.** Migration `0018` requires the finishing lesson to be on its path, records one claim per learner and path, and backfills claims from history without deleting or debiting anything. Reproduced on `0017` first. See `DECISIONS.md` D-006.
- **Client bonus uses the lesson's own path**, not the learner's active path.
- **Queue no longer stalls.** Permanently rejected completions and purchases are quarantined on the device. Temporary failures retry the same operation. The balance is replaced only once nothing sendable remains. See D-007.
- **Export is complete.** Every list is read page by page in stable order, and a failed page fails the whole export. See D-008.
- **Erase reports honestly.** The device is cleared once the server confirms, and a sign-out failure no longer reports a completed erase as failed. See D-009.

## P01 · exit list, status

| Brief requirement                                | State                                                                             |
| ------------------------------------------------ | --------------------------------------------------------------------------------- |
| Single 50-kiwi path award, single event          | Done in PGlite, including the 0017 reproduction                                   |
| Correct replay                                   | Done in PGlite                                                                    |
| Concurrent behaviour                             | **Not proven.** Single-connection PGlite cannot test it. Staging test needed.     |
| Late login, rejection then valid work            | Rejection then valid work: unit-tested. Late login: existing identity tests only. |
| Purchase race                                    | **Not tested**                                                                    |
| Disconnected deletion, failed session cleanup    | Code changed. **Not exercised in a browser or in cloud.**                         |
| Two tabs, stale acknowledgement                  | **Not done.** No server revision exists to order replies.                         |
| Null-owner work                                  | Policy unchanged: never reassigned to another session. No new test.               |
| Export pagination                                | Done in unit tests. Not checked against real row counts.                          |
| Clearing this browser vs deleting server records | **Not done in the UI**                                                            |

## Open risks

- **P01 is partial.** Several exit items need a Supabase staging project with two sessions, or a real browser with two tabs. Neither is available in this environment, so they are not claimed.
- **Quarantined items are invisible to the learner.** The store keeps them with a reason, but no screen explains them yet. The displayed balance corrects only when the queue drains.
- **Reference artifact not captured.** The interactive reference could not be inspected in an automated browser from this session. No pixel or interaction parity is claimed. See `PARITY.md`.
- **Scope.** The brief describes 21 sequential phases. Each needs its own branch, PR, merge commit and verified deployment.
- **Old spec in Git.** `MASTER_PROMPT.md` is tracked and describes the earlier product. The brief states it is superseded for product direction. The precedence note in `CLAUDE.md` and `AGENTS.md` is not yet updated.
- **Two progress logs.** `PROGRESS.md` (root), `docs/PROGRESS.md` and `docs/IMPLEMENTATION_PROGRESS.md` still disagree. This file is the new index.
- **Health is cloud-only.** `/api/health` returns 503 in local mode by design, so a local smoke run cannot pass its health check.

## Tests

See `TESTS.md`.
