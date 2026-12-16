# Finanz Radar v100 · release status

Single current index for the rebuild programme. Machine-readable mirror: `docs/radar/progress.json`.
Authoritative per-phase evidence lives in each phase's pull request and in the release ledger kept outside Git.

## Phase state

| Phase   | Scope                                          | State                                                                                                                        | Branch                            | PR                     |
| ------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ---------------------- |
| P00     | Baseline, release identity and smoke harness   | Merged, partial (see open items in `progress.json`)                                                                          | `radar/p00-reference-and-release` | #109 (merge `6d26229`) |
| P01     | Recover trust in progress, rewards and erasure | Code complete locally. Partial until the items below are closed. Migrations `0018` and `0019` are not applied to production. | `radar/p01-state-integrity`       | pending                |
| P02–P20 | See the brief                                  | Not started                                                                                                                  | —                                 | —                      |

## Current flag state

- No Radar feature flag exists yet. The live site serves the existing India experience.
- `RADAR_ATOMIC_SHOP` (server, default off): when `true`, purchases run as one transaction through migration `0019`. Leave it off until `0019` is applied.
- P01 changes learner-visible behaviour (path bonus, queue, export, erase messages, Profile section, cross-tab sync) without a flag. Each one fixes a defect rather than adding a feature.

## Database state

| Migration                     | Purpose                                     | Applied to production (`finanz-india`)                            |
| ----------------------------- | ------------------------------------------- | ----------------------------------------------------------------- |
| `0017_path_completion_reward` | Original path bonus                         | Yes                                                               |
| `0018_path_reward_claims`     | Path bonus paid once; claim table; backfill | **No.** The double-award defect stays live until this is applied. |
| `0019_atomic_shop_purchase`   | Transactional purchase function             | **No.** Not needed while `RADAR_ATOMIC_SHOP` is off.              |

The app code in this phase works with the current database. `0018` and `0019` both need explicit authorization before they are applied.

## P01 · what changed

- **Path bonus paid once.** `0018` requires the finishing lesson to be on its path, records one claim per learner and path, and backfills claims without deleting or debiting anything. Reproduced on `0017` first. See D-006.
- **Client bonus uses the lesson's own path**, not the learner's active path.
- **Queue no longer stalls.** Permanently rejected completions and purchases are quarantined on the device. Temporary failures retry the same operation. See D-007.
- **Export is complete.** Every list is read page by page in stable order, and a failed page fails the whole export. See D-008.
- **Erase reports honestly.** The device is cleared once the server confirms, and a sign-out failure no longer reports a completed erase as failed. See D-009.
- **Purchases are one transaction** behind a flag. See D-011.
- **Two tabs share one record**, and a late balance reply cannot roll it back. See D-012.
- **Profile shows work waiting on this device** and lets the learner discard work the service rejected. Work started before an account existed stays on the device and is never sent elsewhere. See D-010.

## P01 · exit list, status

| Brief requirement                                | State                                                                                                                          |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Single 50-kiwi path award, single event          | Done: PGlite tests, and a two-session race on real Postgres 17                                                                 |
| Correct replay                                   | Done in PGlite                                                                                                                 |
| Concurrent behaviour                             | Done on real Postgres 17 (local container). **Not yet on staging.**                                                            |
| Late login, rejection then valid work            | Rejection then valid work: unit-tested. Late login: identity tests only, no browser test.                                      |
| Purchase race                                    | Done on real Postgres 17 for the function. The route with the flag on is not yet tested end to end.                            |
| Disconnected deletion, failed session cleanup    | Code changed. **Not exercised in a browser or in cloud.**                                                                      |
| Two tabs, stale acknowledgement                  | Done for the shared record and for late replies (browser test for the first, unit tests for the second). Heuristic: see D-012. |
| Null-owner work                                  | Decided (D-010) and shown in Profile. No browser test.                                                                         |
| Export pagination                                | Done in unit tests. Not checked against real row counts.                                                                       |
| Clearing this browser vs deleting server records | Explained in Profile. **No browser-only clear is offered**, because no recovery path exists (D-013). Needs a product decision. |
| Quarantined items visible to the learner         | Done in Profile, with a discard action.                                                                                        |

## Open risks

- **Production has the double-award defect until `0018` is applied.** Applying it needs explicit authorization.
- **Shop route not live until `0019` and the flag.** Without them, the old two-step purchase remains, and its orphan-row window is still open.
- **No recovery path for anonymous progress.** A browser-only clear is withheld for that reason. D-013 needs a product decision.
- **P01 is partial.** Several exit items need a Supabase staging project or a cloud session. Neither is available here, so they are not claimed.
- **Reference artifact not captured.** No pixel or interaction parity is claimed. See `PARITY.md`.
- **Scope.** The brief describes 21 sequential phases. Each needs its own branch, PR, merge commit and verified deployment.
- **Old spec in Git.** `MASTER_PROMPT.md` is tracked and describes the earlier product. The precedence note in `CLAUDE.md` and `AGENTS.md` is not yet updated.
- **Two progress logs.** `PROGRESS.md` (root), `docs/PROGRESS.md` and `docs/IMPLEMENTATION_PROGRESS.md` still disagree. This file is the new index.
- **Health is cloud-only.** `/api/health` returns 503 in local mode by design.

## Tests

See `TESTS.md`.
