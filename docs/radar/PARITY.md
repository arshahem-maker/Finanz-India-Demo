# Radar evidence and engineering ownership

The [state register](parity.json) distinguishes interactive observations from inferred screens. On 16 December 2026 the interactive viewer exposed a logical 390 × 844 phone with 46 px corners and an Inter base. The first-run assistant offered three names and custom entry. Six product shortcuts showed missing-data prompts, then example comparisons after sample connection. The separate automated capture client reached a verification page. No stored screenshot match or measured visual score is claimed.

## Private comparison

Run `node scripts/radar-board.mjs /absolute/private/directory` outside the public output tree with a dedicated existing evidence folder. The script writes its index.html there. For each register key, supply phone-interior PNGs named KEY.reference.png, KEY.build.png and KEY.diff.png. Regenerate after adding evidence. Select a state to inspect the images and vary the overlay. Missing evidence is reported directly.

Store alongside each capture its state key, market, route, fixture and seed, clock, viewport, capture timestamp, build revision and observed action. Confirm active screens after transitions settle. Normalize font loading, scale and device chrome before comparison. Do not mask content. Record intentional departures and unresolved differences. Keep captures private.

## Ownership and migration map

| Domain | Responsible module | Contract and disposition |
|---|---|---|
| Entry and navigation | src/app/layout.tsx, src/components/session/surface-boundary.tsx, src/proxy.ts | Separate public and learner boot. Lab never mounts presenter shortcuts, account theme or sign-in. Preserve legacy links through cutover. |
| Experiment workbench | src/app/lab, src/components/lab, src/lib/lab | Input from allowlisted public scenarios, output to URL and isolated fixtures. Expand presets in P03. |
| Identity and private state | src/lib/store, src/lib/supabase, src/components/profile | Keep device ownership and queued operations separate from lab. Check export and deletion with P01. |
| Brand and interaction | src/components/fz, src/app/globals.css, src/lib/brand-colors.ts | Migrate shell and components against measured evidence in P02. |
| Learning | src/content/lessons, src/components/lesson, src/lib/learning-journey.ts | Preserve lesson IDs and progress. P04 and P05 rebuild first launch and the learning graph. |
| Money and opportunities | src/components/tools, src/lib/money.ts | Keep calculators and replace fixture-only routes with typed financial workflows in P06–P15. |
| Conversation | src/components/ask, src/app/api/ask | Reviewed answers and consent-scoped context for P11–P12. |
| Partner simulation | src/lib/lead-client.ts, src/app/api/leads, src/app/api/partner | Keep idempotent demo receipts and explicit consent. P16 adds appointment states. |
| Database | supabase/migrations, supabase/tests | Additive schema changes and isolated rollback checks. Never test using live learner records. |
| Reporting and operations | src/components/engine, src/lib/forecast.ts, scripts/smoke-release.mjs | Separate aggregates and synthetic cohorts. P18 reconciles economics, P19–P20 verify cutover. |

## Baseline gates

Run `node scripts/check-radar-suites.mjs` to check Playwright discovery in both modes and the register. CI then executes both suites. The local suite exercises scenario persistence and the cloud-boundary suite blocks provider calls while checking both markets. Public build identity remains at /api/version.
