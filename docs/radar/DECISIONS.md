# Decisions

Each entry: conflict, evidence, decision, rejected alternative, user impact, reversible path.

## D-001 · Release identity comes from the host commit SHA, read at request time

- **Conflict.** The brief asks for a build-revision identifier that a smoke script can check against the deployed SHA.
- **Evidence.** Vercel injects `VERCEL_GIT_COMMIT_SHA` and `VERCEL_ENV` into the runtime environment. A build-time `NEXT_PUBLIC_` value would be baked into the bundle and would not change on an instant rollback to an older immutable deployment.
- **Decision.** Read the two variables in the route handler, validate the SHA as 40 lower-case hex characters, and fall back to `"unknown"`.
- **Rejected.** Generating a file at build time. It would need a build step and would describe the build, not the running deployment.
- **User impact.** `/api/version` is public. It exposes only the SHA and environment, and it is tested to exclude project and account IDs.
- **Reversible.** Yes. Delete the route and the smoke script.

## D-002 · The smoke check is read-only and strict on health

- **Decision.** `scripts/smoke-release.mjs` issues GET requests only. It requires `/api/health` to report `ok: true` on production, because the production alias runs in cloud mode.
- **Rejected.** Treating a 503 health result as a warning. A warning would let a broken database look like a healthy release.
- **Consequence.** A local smoke run against a forced-local build reports a health failure. That is the intended behaviour, and the failure is documented in `STATUS.md`.

## D-003 · No parity is claimed without captured reference evidence

- **Conflict.** The brief asks for pixel-level parity and a full screen inventory before implementation. It also says a blocked reference must not stop independently testable work, and that gaps must be recorded rather than invented.
- **Decision.** P00 records the reference as an evidence gap in `PARITY.md`. Phases that need measurements (P02 onward) must capture the reference first or record the gap again.

## D-004 · Merges use a merge commit, and CI is the gate

- **Evidence.** The repository allows merge, squash and rebase merges. `main` has no branch protection and no required reviewers.
- **Decision.** Use `gh pr merge --merge` for every phase, so each phase branch stays visible in history. Require `CI / verify` green before merging. Do not self-approve in any review UI, and do not use admin overrides.
- **Rejected.** Squash merges, which would hide each phase's commits on `main`.

## D-005 · Scope of this turn

- **Decision.** Deliver the P00 slice that is testable in one pass: release identity, the smoke check and the record files. The remaining P00 items (ownership map, machine-readable parity board, lab and learner isolation CI check, reconciliation of the four progress logs) stay open and are listed in `STATUS.md`.
- **Reason.** Each remaining item needs a decision or an external input that this turn does not have.

## D-006 · The path bonus is claimed once per learner and path, by the lesson on that path

- **Conflict.** The brief says a path pays 50 kiwis once, and that the finishing lesson must belong to the required set. Migration 0017 paid on any first completion once the caller's list was complete.
- **Evidence.** Reproduced in PGlite on 0017: an optional lesson completed after a path paid 50 again, and a caller list that was already complete paid for an off-path lesson. Both now pass on 0018.
- **Decision.** Migration 0018 requires the finishing lesson to be in the path list, requires every listed lesson to be complete, and inserts a claim row on `(user_id, path_id)` with `ON CONFLICT DO NOTHING` in the same transaction. The bonus is paid only when the insert wins.
- **Shared Welcome.** `welcome-to-finanz` is listed in every path, but its own `pathId` is `sip-path`, and the server passes the lesson's own path. So Welcome can close only the SIP path. This is the stable rule for shared lessons.
- **Curriculum revisions.** The rule reads the path list from `PATH_LESSONS` at completion time. A revised list affects only future claims. Existing claims are not recalculated.
- **Backfill.** Claims are copied from the earliest `path_completed` event per learner and path. Events are not deleted and no balance is debited. A learner paid twice before this change keeps both payments; the claim table records one.
- **Rejected.** Recomputing the bonus from history. It would debit learners for a defect they did not cause.
- **Reversible.** The claim table can be dropped and the function reverted to 0017. Kiwis already paid are not affected either way.

## D-007 · Rejected queue items are quarantined, and the queue keeps moving

- **Conflict.** A permanent rejection used to throw, so the queue retried it forever and held back every later action. The brief asks for quarantine of permanent failures and no blockage.
- **Decision.** Statuses 400, 403, 404 and 422 quarantine the one action, with the server's code, on the device. Temporary failures (network, 5xx, 409, 429) retry the same operation id, honouring `Retry-After` up to 60 s. A 401 stops the flush without retry, and the work stays on the device. The general queue now sends one action per request, so one malformed action cannot block a purchase.
- **Balance rule.** The server's balance replaces the local one only when nothing sendable remains for that owner. An optimistic reward or purchase still waiting is therefore not wiped by an earlier reply.
- **Gap.** A quarantined action's optimistic reward stays on the displayed balance until the queue drains, and it is then corrected. Nothing in the UI yet explains a quarantined item or offers recovery. That is open work.
- **Rejected.** Dropping quarantined actions. Losing learner work to a validation error would be a silent data loss.

## D-008 · Export reads every page in a stable order, and fails as a whole

- **Conflict.** The hosted API caps each response at 1,000 rows (`max_rows` in `supabase/config.toml`). The export read each table in one request, so a long history was silently truncated.
- **Decision.** Each list is read through `readAllPages`, ordered by a unique key, advancing by the rows actually returned, and stopping at the first empty page. Any failed page fails the export with a 500. A partial file is never presented as complete.
- **Rejected.** Raising `max_rows`. It would change a platform-wide setting to fix one endpoint.

## D-009 · Erase clears this device before sign-out, and reports each outcome honestly

- **Conflict.** The erase flow ran the server delete and sign-out in one block. A sign-out failure after a successful delete reported "nothing was deleted", which was false.
- **Decision.** After the server confirms (204), the device state is cleared first. Sign-out runs next. If it fails, the learner is told that the data is erased and that this browser still needs signing out, and the page stays visible. A network error during the delete says the erase could not be confirmed, because the server may have acted.
- **Gap.** This branch is not exercised in a real browser. It needs a cloud test with a failing sign-out.

## D-010 · Work started before an account existed stays on the device, and is never sent to another account

- **Conflict.** Some queued work was created before the browser had a session. The brief says never reassign unowned work to an unrelated session, and also says the learner must be able to see what is waiting.
- **Decision.** Such items keep no owner. They are never sent to any session. Profile says how many are waiting like this, and that they "are never sent to a different account". They are removed only by the learner, through the discard action, and only when the service has rejected them.
- **Why not auto-attach.** Attaching them to the next session would hand a learner's work to whoever signs in next on this browser. That is the exact defect the brief names.
- **Gap.** There is no way yet to attach them to the same learner when they later link an account, because no account linking exists. That needs a recovery mechanism (see D-013).

## D-011 · A shop purchase is one database transaction, behind a server flag

- **Conflict.** The buy route wrote the ownership row, then spent kiwis, then deleted the row if the spend failed. If the delete failed, the learner kept a cosmetic item without paying. The brief requires transactional balance changes.
- **Evidence.** Two-session race on real Postgres 17: the losing session's ownership row committed (see `TESTS.md`).
- **Decision.** Migration `0019_atomic_shop_purchase.sql` adds `buy_shop_item_atomic`. It locks the balance row, checks for an existing purchase and the balance, then writes both changes together. The route uses it when `RADAR_ATOMIC_SHOP=true`. The flag is off by default.
- **Why a flag.** Migration `0019` is not applied to production. With the flag off, the deployed route is unchanged, so this build works against the current database.
- **Rejected.** Changing the route without the flag. That would break every purchase until the migration is applied.
- **Reversible.** Turn the flag off, or leave it off. The function is additive and is not called while the flag is off.
- **Outstanding.** Apply `0019` to production, then set `RADAR_ATOMIC_SHOP=true`. Both need explicit authorization.

## D-012 · Two tabs share one record, and a late balance reply cannot roll it back

- **Conflict.** Each tab writes its whole state on every change. A tab holding an older copy overwrote the other tab's newer balance or queued work on its next write. A slow reply could also roll the balance back.
- **Decision.** A tab reloads the stored record whenever another tab writes it, so it never writes an older copy. Each confirmed balance carries `confirmedAt`. A reply is ignored if a balance was confirmed after the request was sent.
- **Limit.** There is no server revision, so the guard works on time, not on order. A reply to a request sent before another tab's confirmation is ignored, even if the server processed that request later and it is the newer one. That errs toward the value the learner already sees, and the next sync corrects it.
- **Verified.** The two-tab browser test fails with the listener removed and passes with it.

## D-013 · Clearing only this browser is not offered, because no recovery path exists

- **Conflict.** The brief asks to separate clearing this browser from deleting server records. In cloud mode, a learner's progress belongs to the anonymous session that this browser holds. Clearing only the browser would leave that progress unreachable, because there is no recovery code and no account linking.
- **Decision.** Profile explains the difference, and offers only "Erase everything", which deletes the server record and clears the browser. It does not offer a browser-only clear.
- **Recommendation (chosen).** Upgrade the anonymous session to a permanent account by adding an email address, using Supabase's anonymous-to-permanent upgrade. The upgrade keeps the same user id, so every progress row, purchase and claim stays attached, and the learner can sign in from another browser to recover it. Work started before an account existed (D-010) is then attached to the same learner by the same user id.
- **Why not a recovery code.** A code is a secret the learner must store, and a lost code means lost progress. It also needs its own redemption endpoint and its own abuse controls. The upgrade reuses the auth system already in use.
- **Why it is not built in this phase.** Adding an email collects personal data. The upgrade needs a consent notice, a privacy-page change and product sign-off on the wording, and each of those is a decision for the product owner. Building it now would collect data the brief has not approved.
- **Until then.** Browser-only clear stays withheld. Once the upgrade ships, offering a browser-only clear becomes safe, because the progress is recoverable by signing in.

## D-014 · The first P02 slice builds only what a test can check

- **Conflict.** The brief asks for the full reference design system and shell. The reference could not be captured in this session, so visual tokens would be unverified.
- **Decision.** Build the segmented control, and browser checks for the shell's keyboard reach, active state and navigation. Record the reference tokens, scroll restoration, back-action rules and screenshot comparison as open work in `P02-shell.md`.
- **Segmented control.** A radio group with one tab stop, the WAI pattern for choosing one option from a set.
- **Shell checks** start from an onboarded stored record. A fresh desktop visitor sees the public landing page at `/home`, which has no tab bar.
- **Reversible.** Each item is independent. The control can be removed without touching the shell.

## D-015 · Lab scenarios live in the address bar, not in storage

- **Conflict.** A lab state could be kept in storage or in the URL.
- **Decision.** The URL. A shared link then carries the whole scenario and nothing about a learner. Storage would tie the state to one browser, and a reset would need to clear it.
- **Reversible.** Yes: storage could be added later without changing the scenario model.

## D-016 · Unknown lab markets are a 404 at the proxy

- **Conflict.** The page cannot return 404 once streaming has started, and `dynamicParams` is not allowed with `cacheComponents`.
- **Decision.** `src/proxy.ts` answers unknown markets with a real 404, as it already does for unknown offers.

## D-017 · Lab controls show the change before the server confirms

- **Conflict.** A controlled checkbox does not change until the server round trip finishes, so a check in a browser test fails.
- **Decision.** React's optimistic state shows the change at once, and the address bar follows.

## D-018 · The sample lesson is a shortcut, not a replacement for onboarding

- **Conflict.** The brief wants useful content within three taps, with a sample, and without asking personal questions first. The questionnaire took six or more taps.
- **Decision.** The first screen offers "Show me a sample lesson first". Lessons do not need onboarding, and the sample collects nothing personal. The questionnaire stays available.
- **Reversible.** Yes: remove the button.

## D-019 · Radar unlock is built but off until the Radar screen exists

- **Decision.** The count and the activate-or-later choice ship behind `NEXT_PUBLIC_RADAR_UNLOCK` (default off).
- **Reason.** Activating a screen that does not exist would be a false success.
- **Reversible.** Set the variable and redeploy.

## D-020 · Lesson position is stored on the device

- **Decision.** Card index and answers persist in the local record; nothing new is sent to the server.
- **Trade-off.** Resume does not follow the learner to another device.

## D-020 · Atomic purchase path after migration verification

The rebuild requires transactional rewards and purchases. The production migration register contains 0019. The purchase handler now uses that function by default, with no compensating delete or split-write fallback. An explicit false value pauses purchases. No change to deployment environment settings. The disposable PostgreSQL test checks real concurrent sessions. The handler test uses a stub session and a PGlite database. Neither test represents a hosted learner purchase.

## D-021 · Receipt replay and browser data

Operation receipts remain immutable. Completion and onboarding responses now include a fresh owner-scoped balance read, including on replay. The browser ignores a reply predating a confirmed purchase. The client timestamp remains a heuristic across simultaneous tabs. Exports distinguish browser and service copies. On a service-enabled build, temporary offline mode never substitutes local-only deletion for a failed remote erase.

## Native shell and release boundary

The normal mobile viewport omits pretend system chrome. Larger displays fit a 390 by 844 mock phone. Home and path share illustrative topics. The native sample routes and lab comparison are intentionally isolated from learner storage and auth refresh. Only public navigation IDs enter history. A simulation notice takes space above the content. Press and sheet timings of 120 and 280 ms are proposed. A reduced-motion preference disables both. Tip saves last for the current mounted sample only until the recommendation phase.

## Workbench boundaries

The clipboard action shares only a public preset. Legacy allowlisted query options remain readable for compatibility. Changes to live scenario controls are ephemeral. Clock arithmetic operates on calendar dates, clamping month-end dates, with no background scheduling. A seeded appointment hour is illustrative. Simulated news uses fictional cases. LATAM disables connections and suppresses local amounts. US suppresses the ordinary wallet and previews USD investing. No provider, real call, booking, or broker action is available.

### P04 · Guest data

The guest sample has no age-dependent features, account creation, advice, identity checks, credit eligibility, external sharing or partner permissions. The fictional Italian sign-up is labelled. Indian guests see no inferred name. The optional local sample record contains only assistant nickname, topic index and step, validated per market. Unchecking clears that record. No typed nickname enters analytics, query strings or lab exports. A lab replay always starts fresh.

### P05 · Isolated learning

Use session storage per market for sample course state, including in-progress answers. Temporary memory is the fallback. The optional welcome preference remains separate. Lab toggles seed an in-memory copy with the reference counters. Resetting that copy cannot affect a standalone sample. Practice and first completions reuse the existing reward, hearts and streak rules. Replays never earn currency. Lab time advances from its scenario. Standalone days follow Rome and Kolkata.

### P06 · Scope and evidence

Use integer minor units. Monthly sample bill, subscription and fee differences are independent and annualised over twelve unchanged months. Other areas show coverage only. No realised saving is recorded. Household and group state is local to the current phone, with separate approval for bills and subscriptions. Declining, removing, leaving or revoking a field immediately excludes it. Never send invitations.

### P07 · Read-only synthetic sources

Eight sample sources are an implementation choice pending reference verification. Communication permissions are separate. A source must be ready before it can affect coverage or opportunities. Source revisions prevent an older response restoring revoked access. Bank and payslip share the same payroll event ID so only one copy counts. Local JSON review accepts at most 32 KiB and 100 strictly validated rows per import. The first amount is editable. No document, record or permission is sent or saved to disk by the app. A disconnected source loses all its records, while other independently approved copies remain.

### P08 · Assets and cash flow

The four-source Italian fixture reconciles €4,239.71 current, €6,120 savings and €6,300 holdings. These are sample components selected to match the observed total. No verified outstanding loan principal is available, so this is a partial asset view. Price per kWh is a fictional separate field. Wallet corrections affect only that source revision in the wallet. Dry runs use the lesser of monthly net flow and liquid balance less a reserve, floored at zero. Weekly proposals multiply by 12/52 and round down to a minor unit. No transfers occur. The 30-year model uses independent assumptions shown in the UI.

### P09 · Lab evidence

The lab synthesizes a seven-day signal for each rule. The ₹300 materiality threshold is an experimental choice. All comparison amounts are illustrative inputs. They do not measure a user’s situation. Unknown values stay unknown. Queue ranking uses safety, severity, expiry, available net difference and ID. Duplicate event and conflict keys limit the ledger to one candidate per group. One-time and recurring totals remain separate. Completed reviews and paper jar actions cannot confirm real savings.

### P10 · Shared tips

Home, Radar and Smart Tips use a single decision state per sample phone. Only ID, lifecycle, dates, preferences and simulated delivery identifiers are retained in tab storage. No transaction amount or description goes into links or notification preferences. Lab time advances only when selected. The standalone sample day is fixed. Notifications require local opt-in and simulated time outside quiet hours.

## Radar P11 · Kiwi

Keep up to 12 threads of 20 topic keys in market-specific session storage. Only optional user-supplied names and titles are free text. Reconstruct answers on access. Source details omit merchant text and identifiers. Labs use memory. No remote model or microphone.

## Radar P12 · Personal spaces and automations

Use versioned, allowlisted rules. The clock evaluates at 09:00 market time for at most seven simulated dates. Standalone history is per tab, lab state stays in memory. Rule examples use separate synthetic inputs and check source availability. No external scheduler, contact, bank operation or actual mobile notification.

## Radar P13 · Bills and protection

Keep reviewed utility and cover documents separate from wallet transactions. Corrected the Italian wallet premium from EUR 480 to EUR 486. The standalone motor example starts at EUR 520 with 88 days remaining. No double counting. Records and receipts expire on reload. Callback states are local.

## Radar P14 · Debt, tax and pension

Model only fictional loan and pension inputs. The 730 example is tied to 2026. No payment, refund or tax filing. The 40% marker is a demo control. Unknown rates do not imply zero interest.

## Radar P15 · Investi portfolio

Keep paper cash separate from the wallet. Use millionths of units, round lots in minor currency units, include fees in basis and reverse by ledger ID. Never synthesize broker performance or blend currencies. No order API or external calls.
