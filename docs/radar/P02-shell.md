# P02 · design system and shell (first slice)

## Scope of this slice

The brief's P02 asks for the full reference design system and an adaptive phone shell. This slice delivers what can be
built and checked without the reference capture, and records everything else as a gap.

## Audit against the brief

| Brief item                                                        | State in the repo                                                                                                                                                 | This slice                                                                                                                         |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Reference tokens (colours, Inter weights, type scale)             | The app has its own lime, forest and grass system in `globals.css`. The brief's Radar colours (`#061700`, `#F2F7EE`, `#FFC400`, `#FF8A80`, `#98A692`) are absent. | **Not done.** Those colours are observed in the brief, not verified against the reference. They belong to the Radar surface (P06). |
| Reusable status row, counters, headers, sheets, toasts, dialogs   | Present in `src/components/fz`                                                                                                                                    | Not changed                                                                                                                        |
| Segmented control (listed in the brief)                           | Missing                                                                                                                                                           | **Done:** `SegmentedControl`, a radio group with arrow keys, Home and End, and a 44 px target                                      |
| Five-tab shell with real routes                                   | Present (`TabBar`, `(app)/layout.tsx`)                                                                                                                            | Covered by browser checks                                                                                                          |
| Tab order follows the active variant                              | Not applicable yet: one variant exists                                                                                                                            | Deferred to P03, when variants exist                                                                                               |
| One back action per layer, previously active tab scroll restored  | Not verified                                                                                                                                                      | **Open.** Needs a browser check and a scroll store per tab.                                                                        |
| No duplicate mounted phone DOM                                    | The shell mounts one tab bar and one page                                                                                                                         | Checked by the e2e structure (one `nav[aria-label="Main"]`)                                                                        |
| Exit: keyboard and touch reach                                    | Checked                                                                                                                                                           | **Done** for the tab bar on both profiles                                                                                          |
| Exit: active state survives reload                                | Checked                                                                                                                                                           | **Done**                                                                                                                           |
| Exit: no stray locks, traps or timers from repeated route changes | Not checked                                                                                                                                                       | **Open**                                                                                                                           |
| Exit: screenshots meet the §5 measurements                        | No reference captured                                                                                                                                             | **Blocked** by the reference gap (see `PARITY.md`)                                                                                 |

## Decisions

- **D-014 · Build the parts that can be verified now, and record the rest.** The reference could not be captured in
  this session. Visual tokens taken from the brief would be unverified, and the Radar surface is P06's job. So this
  slice adds only behaviour that a test can check: the segmented control and the shell's keyboard and route
  behaviour. The reference colours wait for the capture.
- **Segmented control is a radio group, not tabs.** The brief describes choosing one option from a set, such as a
  time range. A radio group with one tab stop is the WAI pattern for that.
- **Shell checks start from an onboarded stored record.** A fresh desktop visitor sees the public landing page at
  `/home`, which has no tab bar. The checks are about the app shell, so they begin inside the app.

## Evidence

| Check                                                                                                 | Where                                          | Result                     |
| ----------------------------------------------------------------------------------------------------- | ---------------------------------------------- | -------------------------- |
| Segmented control: checked and tab stop, click, arrow keys with wrap, Home and End, no matching value | `src/components/fz/segmented-control.test.tsx` | 5 passed                   |
| Five tabs reachable in order by keyboard                                                              | `e2e/shell.spec.ts`                            | Passed, mobile and desktop |
| Active tab follows the route and survives a reload                                                    | `e2e/shell.spec.ts`                            | Passed, mobile and desktop |
| Each tab opens its page and becomes current                                                           | `e2e/shell.spec.ts`                            | Passed, mobile and desktop |

## Update: scroll, stray state

- **Per-tab scroll restoration: done.** Each tab's position is recorded when the learner presses a tab, and restored when they return. Recording on the press, not on scroll events, is what makes it exact: a scroll event can fire while the next page is already mounting. The app scrolls in two places (the window on desktop, the phone-frame wrapper on mobile), and both are handled. Checks: `e2e/shell-scroll.spec.ts`, which uses a real wheel scroll. Before the fix, desktop came back at 24 px instead of 48 px. That failure is the negative control.
- **Stray state across repeated changes: done** for scroll lock, open dialogs and duplicate tab bars after 15 tab presses. Check: `e2e/shell-stray.spec.ts`.
- **Timers: not checked.** Browser timers have no clean public count, so this needs a different method (a later P19 hardening item).
- **One back action per layer: not specified.** The brief gives no rule for which screen has a back action. Until P04 defines the first sub-flow, there is nothing to test.

## Open items for later P02 work

1. Capture the reference (or an authorised export) and derive the tokens from measured screens.
2. One back action per layer, once a sub-flow defines it (P04 onward).
3. Timer checks across route changes (P19 hardening).
4. Variant-aware tab order and labels, when P03 provides variants.
5. The §5 screenshot comparison, once the capture exists.

## Native follow-up superseding the first slice

- Inter, status row and counters, one scroll container, separate Radar button and variant-aware bar. The default width is 390 with a 46px desktop corner radius. The 291 by 71 bar floats 35px above the edge. Variant B inserts Smart Tips between money and space. My space switches variants.
- Lab phone comparison uses view=phone. Native /it and /in have no operator panel. Small screens use the native viewport. An explicit simulation notice and accessible buttons are intentional deviations.
- The sample map, money breakdown, saved tip and Radar lock demonstrate navigation. Full curricular content, unlock, wallet and recommendation decisions belong to later phases. The legacy learner routes keep their own records.
- Browser tests cover the back action, focus, rotation and scroll restoration. Interactive measurements and private implementation screenshots are distinct from reference pixel comparison, which remains open.
