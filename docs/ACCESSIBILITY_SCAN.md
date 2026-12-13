# Automated accessibility scan

Written for: the person checking accessibility before a pilot.

Run it with `BASE_URL=http://localhost:3100 node scripts/a11y-scan.mjs` against a production build. It loads 11 main screens at 390 and 1440 pixels with reduced motion on, and runs axe-core against WCAG 2.0 A and AA, 2.1 AA and 2.2 AA.

## Result, 13 December 2026

- 22 page and width combinations scanned.
- 0 serious or critical violations.
- Every page loaded at its own address, with no redirect.

## What this does and does not show

Automated scanning catches only part of accessibility. It does not test reading order in a screen reader, spoken labels in context, focus order across a whole journey, text zoom beyond the reflow check, or anything requiring a person to judge meaning. The manual checks in docs/QA_SCRIPT.md still need a tester with a screen reader and a real phone.

Related checks already run: 320-pixel overflow, touch-target heights (fixed for the two text links), reduced motion (no running animations), and a three-second API delay (the start heading appears in about 160 ms).
