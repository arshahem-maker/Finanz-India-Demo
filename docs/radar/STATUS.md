# Radar release notes

See [the current phase index](../../PROGRESS.md) and [machine-readable status](progress.json). The sections below preserve P01 engineering evidence.

## Current flag state

- NEXT_PUBLIC_RADAR_UNLOCK defaults off. The live site serves the existing India experience.
- The shop uses migration 0019 by default. An explicit false value for RADAR_ATOMIC_SHOP pauses purchases.
- P01 changes learner-visible behaviour (path bonus, queue, export, erase messages, Profile section, cross-tab sync) without a flag. Each one fixes a defect rather than adding a feature.

## Database state

| Migration                     | Purpose                                     | Applied to production (`finanz-india`)                                          |
| ----------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------- |
| `0017_path_completion_reward` | Original path bonus                         | Yes                                                                             |
| `0018_path_reward_claims`     | Path bonus paid once; claim table; backfill | Yes. Applied with the owner's authorization: 40 events kept, 39 claims written. |
| `0019_atomic_shop_purchase`   | Transactional purchase function             | Yes. Applied. Transactional handler covered by PGlite.                          |

Production migration history includes 0018 and 0019.

## P01 · what changed

- **Path bonus paid once.** `0018` requires the finishing lesson to be on its path, records one claim per learner and path, and backfills claims without deleting or debiting anything. Reproduced on `0017` first. See D-006.
- **Client bonus uses the lesson's own path**, not the learner's active path.
- **Queue no longer stalls.** Permanently rejected completions and purchases are quarantined on the device. Temporary failures retry the same operation. See D-007.
- **Export is complete.** Every list is read page by page in stable order, and a failed page fails the whole export. See D-008.
- **Erase reports honestly.** The device is cleared once the server confirms, and a sign-out failure no longer reports a completed erase as failed. See D-009.
- **Purchases are one transaction** by default. See D-020.
- **Two tabs share one record**, and a late balance reply cannot roll it back. See D-012.
- **Profile shows work waiting on this device** and lets the learner discard work the service rejected. Work started before an account existed stays on the device and is never sent elsewhere. See D-010.

## P01 · exit list, status

| Brief requirement                                | State                                                                                                                          |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Single 50-kiwi path award, single event          | Done: PGlite tests, and a two-session race on real Postgres 17                                                                 |
| Correct replay                                   | Done in PGlite                                                                                                                 |
| Concurrent behaviour                             | Done on real Postgres 17 (local container). **Not yet on staging.**                                                            |
| Late login, rejection then valid work            | Rejection then valid work: unit-tested. Late login and account replacement covered at browser network boundary.                |
| Purchase race                                    | Done on real Postgres 17 for the function. POST to SQL covered with PGlite and stubbed auth.                                   |
| Disconnected deletion, failed session cleanup    | Browser network-double tests cover service refusal, offline mode and cleanup failure.                                          |
| Two tabs, stale acknowledgement                  | Done for the shared record and for late replies (browser test for the first, unit tests for the second). Heuristic: see D-012. |
| Null-owner work                                  | Decided (D-010) and shown in Profile. No browser test.                                                                         |
| Export pagination                                | Done in unit tests. Not checked against real row counts.                                                                       |
| Clearing this browser vs deleting server records | Explained in Profile. **No browser-only clear is offered**, because no recovery path exists (D-013). Needs a product decision. |
| Quarantined items visible to the learner         | Done in Profile, with a discard action.                                                                                        |

## Open risks

- **No recovery path for anonymous progress yet.** The recommended design (email upgrade of the anonymous session) needs consent wording and sign-off before it is built (D-013).
- **Hosted staging is not used.** The concurrency and cloud checks run on a local Postgres and against a network double. Nothing has been run on a hosted staging project.
- **Reference artifact not captured.** No pixel or interaction parity is claimed. See `PARITY.md`.
- **Scope.** The brief describes 21 sequential phases. Each needs its own branch, PR, merge commit and verified deployment.
- **Health is cloud-only.** `/api/health` returns 503 in local mode by design.

## Tests

See `TESTS.md`.

## P02 native shell follow-up

P01 recovery released via [#119](https://github.com/arshahem-maker/Finanz-India-Demo/pull/119#issuecomment-7778926079) at 83464f2. Both CI runs passed. The two-parent release served the verified version and healthy cloud mode.

The new sample entry points are /it and /in. Lab reviewers can open the same component with view=phone. The existing learner root stays in service until cutover. No schema or flag changes.

## P03 workbench follow-up

P02 [native shell](https://github.com/arshahem-maker/Finanz-India-Demo/pull/120#issuecomment-7779561676) and [paint repair](https://github.com/arshahem-maker/Finanz-India-Demo/pull/121#issuecomment-7779766088) shipped. Main at c98c25d passed with retained Lighthouse reports and a Home LCP of 1285 ms in CI.

Both labs mount the shared phone. The searchable panel controls the active sample and supports a public preset link. A 38-item catalog previews the selected subject. Product-specific eligibility, recommendations, first launch and downstream partner experiences are separate phases.

## P03 release and P04 follow-up

#122 merged as e979472. CI runs 49862692617 and 49864072138 passed. Production dpl_2v7Pv91Bj25AgQ5HTtz3uMzVvGbr served the expected revision. Both labs passed the month, lessons, card, reset and isolation smoke checks.

P04 adds guest exercises to /in and fictional assistant naming to /it. Add ?tab=home to open the map directly. Lab First open, Replay onboarding and Onboarding use the same flow in memory. The launch route at / is unchanged.

## P04 release and P05 courses

#123 merged as a82555c. Runs 50015018316 and 50016074720 passed. Deployment dpl_2YRS3rnvYwTQ1LDn31W9aCfudmuz served the new welcome experience. Both markets passed a live guest exercise and returned to Home.

The sample phone has 22 Italian positions and 17 Indian lesson IDs. My progress opens practice, freeze purchases and reset. The India learner experience still owns its full lesson cards, existing awards and cloud progress. The two samples never submit completions or imply partner eligibility.

## P05 release and P06 Radar

#124 merged as d8935e2 with CI runs 50018627046 and 50019645453 green. Production dpl_4YXb9hC45Qeve4GPPq2D6SY5gNny passed first lesson, recap, reward, map return and both lab checks.

Open the lab, select ten lessons and navigate to Radar. Standalone samples retain the ten-lesson unlock requirement. Sharing is fictional. Only approved example fields can contribute. A reload clears the Radar configuration, membership and examples.

## P06 release and P07 sample connections

#125 merged as 53b4d23. CI runs 50022769074 and 50024111387 passed. Production dpl_3shDMJGWxFniystkrXZrcbyexfqF passed family bill approval, annual calculation and removal in both markets.

Select ten lessons in the lab and open Radar, then Connections. The connected fixture supplies four sources and suggests Mail next. The list displays evidence for six checks separately from coverage of selected Radar areas. No provider account is used.

## P07 release and P08 wallet

#126 merged as d1a7aed with runs 50026565936 and 50030895657 green. Production dpl_Cqjk7PqjcThxRDtGanPuz2wciayh passed both sample import, estimate and disconnect flows.

Open /in?tab=money or /it?tab=money and select Connections. In the lab, enable the connected fixture and jump to Money. The wallet reads approved personal examples separately from the household view. The default sample date is 16 December 2026. Lab views follow the experiment date.

## P08 release and P09 recommendations

#127 merged as 429a464. Runs 50033346762 and 50034582476 passed. Production dpl_8zdzeD7e95Pc6vXpWcAUxvMkKxN2 passed both wallet totals, projection table, simulated Autopilot and duplicate dry run checks.

The recommendation bank is available in both labs. Select a card, change test inputs and request a route. Full list, detail, enqueue, fill, open and clear use the same catalogue. Delivery is simulated in the phone only.

## P09 release and P10 feed

#128 merged as e1e8712. Runs 50036956710 and 50038123720 passed. Production dpl_81RHsX6igcp7Czyarc2Pm9khF7bQ passed deduplication and a sample review in both labs. The health endpoint passed on retry after a transient timeout.

Try /in?tab=tips&nav=b and /it?tab=radar. Standalone sample read state uses tab storage. The lab uses memory and the scenario clock. No system notification API is called.

## Radar P11 · Kiwi

#129 merged as 8df3c81. CI runs 50289200913 and 50290392943 passed. Production dpl_7dpZCjubbZGBtFUSNhUMWmPppGjL passed snooze, archive, undo and reload on both markets.

Open chat from the sample phone or an active lesson. Try a connected lab and remove the source. Appointment drafts remain text only. Calls simulate a state change without capturing audio.

## Radar P12 · Personal spaces and automations

#130 merged as bc1f0b3. CI runs 50293439224 and 50294676340 passed. Production dpl_EasGqHDfb2yqn7w9xB7ZtkgqFVMo verified on both markets.

Open My space on /it or /in. Preview 15 rules, save preferences, opt into simulated alerts and compare a lock screen with the in-app WhatsApp view. Kiwi can open the template list. Advance the lab month with the Monday rule active to inspect bounded catch-up.

## Radar P13 · Bills and protection

#131 merged as 6ee792c. CI runs 50298113406 and 50299125445 passed. Production dpl_35oDPqM8nB1k1Xi91mC5i6yQ9guz verified on both markets.

Open My money and choose Bills or Insurance. Verify an independent sample, compare equivalent inputs and explicitly link a document to share a result with Radar, Home, tips and Kiwi. My space shows sample receipts.

## Radar P14 · Debt, tax and pension

radar/p13-bills-and-insurance head b56ea7df12a38b1cde8d007ea5220ded7c0c7068 merged as b99c0771544b38fc7150c86eba8bf87852bc4321 with parents 6ee792c and b56ea7d. [PR](https://github.com/arshahem-maker/Finanz-India-Demo/actions/runs/50302548798) and [main](https://github.com/arshahem-maker/Finanz-India-Demo/actions/runs/50303953426) green. Local 1,133 tests, 108 content, 37 database, 248 browser passes with 26 skips and 14 cloud boundary tests. Main 258 browser passes with 16 skips and 14 cloud boundary. Production dpl_76xbNiqrLV2FAsc4JKLmtEj6FPQE verified.

Open My money on /it or /in to review instalments, compare mortgage costs and check payslip permissions, paperwork and pension projections. Lab result controls open the corresponding module.

## Radar P15 · Investi portfolio

radar/p14-debt-tax-pension head cebb07e2b3c96a4666e82e43e3e3276738bc604a merged as b77b31bf2cb84faa4198574468888623cac20aba with parents b99c077 and cebb07e. [PR](https://github.com/arshahem-maker/Finanz-India-Demo/actions/runs/50544630699) and [main](https://github.com/arshahem-maker/Finanz-India-Demo/actions/runs/50545422566) green. Local 1,145 tests, 108 content, 37 database, 254 browser passes with 26 skips and 14 cloud boundary tests. Main 264 browser passes with 16 skips and 14 cloud boundary. Production dpl_7sKsWdJ6qxgyAXkmhZf7wyRsxoRa verified.

Open My money → Investing in the personal sample or jump to Investi in the lab. Six fictional themes, watch and manual records, broker snapshots, dated sample stories, allocation and a US paper ledger. India remains educational.
