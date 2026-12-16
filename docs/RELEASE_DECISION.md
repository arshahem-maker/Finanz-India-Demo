> Historical snapshot. Use the [current Radar release index](../PROGRESS.md) for phase status, deployment and open work.

# Release decision

Written for: the team deciding whether to show this demo, run a pilot, or launch commercially.

## Decision

| Stage | Decision | Why |
|---|---|---|
| Isolated public demo | Go, with labels | All journeys run without sign-in. Every partner and outcome is labelled fictional or simulated. No real partner call or payment happens. Public numbers are suppressed aggregates. |
| Measured pilot with real learners | Not yet | Needs the human editorial read, the statistics check in the source register, and a data-protection review of the consent notice. Retention and acquisition are modelled, not observed. |
| Commercial launch | No | No partner contract, no permitted referral structure, no payout agreement and no verified attribution. Card acquisition stays off (ADR-038). |

## Evidence

- Unit tests: 275 passing (`npm run check`).
- Content tests: 79 passing (`npm run content:check`).
- Database tests on PGlite: 24 passing (`npm run db:test`).
- Production build in local demo mode passes.
- End-to-end suite: see the run recorded in docs/PROGRESS.md for this release.
- Live project: migrations 0006 to 0016 applied; security advisors show no ERROR findings.
- Production smoke test passed on the live site before this release.

## Feature flags

- `NEXT_PUBLIC_PAYDAY_REMINDER_ENABLED`: off unless set to `true`. Controls the local calendar reminder.
- `NEXT_PUBLIC_FORCE_LOCAL_MODE`: set in CI. Runs the demo without the database.
- `FINANZ_AI_GENERATION_ENABLED`: off by default. Generated answers stay off until a key and a reviewed question list exist.

## Migration order for any new environment

1. 0001 to 0005 (already applied to the live project).
2. 0006 to 0016 in order, with the application deploy that depends on them.
3. Run `npm run db:test` locally before any remote change.

## Rollback

- Disable new writes by reverting the application deploy. The functions in 0007 to 0015 are additive and can stay.
- Revert 0006 only together with the legacy code that calls the revoked functions, and only if that code is restored.
- Cosmetic purchases and device progress are local and can be cleared from the privacy page.

## Known limitations

- The Engine forecast and acquisition figures are planning assumptions, not observed data.
- F-08 now states only the demat total (23.8 crore), checked against NSDL and CDSL. The 19.3% active ratio was removed because its NSE active-client input is not published.
- No screen-reader or real-device test has been run. An automated axe scan of 11 screens found no serious violations (docs/ACCESSIBILITY_SCAN.md). Checks used emulation only.
- Gemini generation is not live: it needs a key.

## Human decisions still open

- The editorial read of every screen.
- Verification of nominee, AutoPay, Aadhaar and cost statements against current primary sources.
- Whether a sponsored educational module or an approved activation model is pursued, and under what permitted structure.
- Partner contracts and any payout arrangement (repair 18).
