# P03 · experiment workbench (first slice)

## Scope of this slice

The brief's P03 asks for a complete workbench: both version modes, every experiment switch, tax variants, navigators, a
fixture clock and deterministic replay. This slice builds the core that the rest depends on, and records what is missing.

## What exists now

| Part                                                        | Where                                                               | Notes                                                                                                     |
| ----------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Scenario model: preset, market, fixed clock, seed, switches | `src/lib/lab/scenario.ts`                                           | Pure. Same input, same output.                                                                            |
| Deterministic random source                                 | `seededRandom` in the same file                                     | mulberry32. Same seed, same sequence.                                                                     |
| Public preset allowlist                                     | `PRESETS` (three presets)                                           | Only these IDs can be shared in a URL.                                                                    |
| Switch allowlist and conflict rule                          | `SWITCHES`, `CONFLICTS`                                             | The conflict is a lab rule, not a product claim. The second switch is turned off and the reason is shown. |
| URL read and write                                          | `parseScenario`, `encodeScenario`                                   | Unknown presets, impossible dates and unsafe seeds fall back to defaults, each with a note.               |
| Lab pages                                                   | `src/app/lab/[market]/page.tsx`, `src/components/lab/workbench.tsx` | Markets `it` and `in`. `noindex`. A banner says it is a simulation.                                       |
| Route guard                                                 | `src/proxy.ts`                                                      | An unknown market is a real 404, as unknown offers are.                                                   |
| Learner isolation                                           | `e2e/lab.spec.ts`                                                   | The stored learner record is byte-for-byte unchanged after lab use.                                       |

## Not done (the brief's P03 list, minus this slice)

- Most switches: tax A/B, simple and full Radar, the profile modes, the Radar-alone versus check-up modes, the drawer
  samples, the call and funnel switches, and the replay controls.
- The navigators, tutorial and first-run replay. They need the screens they navigate to, which come in later phases.
- The interaction census (every control enumerated with its expected effect).
- The LATAM and US simulations, which are later phases.
- Visual layout of the panel and the drawer on narrow screens. The current layout is a plain stack.

## Decisions

- **D-015 · Lab scenarios live in the address bar, not in storage.** A shared link then carries the whole scenario, and
  nothing about a learner. Storage would tie a lab state to a browser, and a reset would then have to clear storage.
- **D-016 · Unknown markets are a 404 at the proxy.** The page cannot return 404 once it has started streaming, and
  `dynamicParams` is not allowed with `cacheComponents`. The proxy answers before any rendering, as it already does
  for unknown offers.
- **D-017 · Controls update the page before the server confirms.** React's optimistic state shows the change at once.
  Without it, a checkbox does not change until the round trip finishes.

## Evidence

| Check                                                                                                            | Where                          | Result                |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------ | --------------------- |
| Seeded sequence repeats; values stay in [0, 1)                                                                   | `src/lib/lab/scenario.test.ts` | Passed                |
| Empty query gives defaults; unknown preset, impossible date, unsafe seed, unknown switch, conflict each reported | same                           | Passed                |
| Round trip through the query string                                                                              | same                           | Passed                |
| Lab says it is a simulation; `noindex`                                                                           | `e2e/lab.spec.ts`              | Passed, both profiles |
| A switch changes the address bar and keeps the preset                                                            | same                           | Passed                |
| A conflict turns the second switch off and shows the reason                                                      | same                           | Passed                |
| An unknown preset falls back and says so                                                                         | same                           | Passed                |
| An unknown market is 404                                                                                         | same                           | Passed                |
| The stored learner record is unchanged after lab use                                                             | same                           | Passed                |

## Follow-up replacing the initial control list

The responsive comparison canvas combines a searchable control drawer, a shared live phone, and an optional recommendation bank. Select the full version for four additional shortcuts. The display is a simulation. The phone renders the latest experiment preview. Missing product panels use sample descriptions until their owning phases ship. The icons preview the nine expression states. The recommendation bank contains all 38 short bilingual topics, grouped by type and area. Its selection and Home preview are implemented. The five-field detail, queue and lifecycle belong to P09.
