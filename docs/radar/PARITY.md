# Parity manifest

Records what the reference looks like, where that knowledge came from, and what is not yet verified. Each row needs an observation source, an implementation status and an exception or disposition.

## Evidence status (P00)

**No reference screen has been captured or compared in this phase.** The interactive reference lives at a share link that an automated browser was not used to open during P00. Nothing below is a measured match. The rows list what the brief asserts so that later phases can verify or reject each assertion.

| Key   | Route                                      | Observed or derived               | Source                    | Implementation evidence                                   | Exception or disposition      |
| ----- | ------------------------------------------ | --------------------------------- | ------------------------- | --------------------------------------------------------- | ----------------------------- |
| R-000 | `/api/version`                             | Derived (engineering requirement) | Brief §4 release protocol | `src/app/api/version/route.ts`, `src/lib/release.test.ts` | Done in P00                   |
| R-001 | Italian reference at `/it`                 | Observed in brief, not verified   | Brief §1                  | None                                                      | Open: needs capture           |
| R-002 | Lab at `/lab/it` and `/lab/in`             | Derived (brief §1.2)              | Brief §1                  | None                                                      | Not started (P03)             |
| R-003 | India default at `/` and `/in`             | Derived (brief §1.2)              | Brief §1                  | `/` exists; `/in` does not                                | Not started (P04 onward)      |
| R-004 | Phone frame 390 × 844 CSS px, 46 px radius | Observed in brief, not verified   | Brief §5 table            | None                                                      | Open: needs capture           |
| R-005 | Passion One display font, Inter base       | Observed in brief, not verified   | Brief §5 table            | Existing design lint restricts display font               | Open: check against reference |

## Required capture (before P02 can claim parity)

- Screens: default first-run, Home, Radar in each scope, Radar introduction, I miei soldi, Smart Tips, Kiwi chat, Academy map, lesson card, quiz, streak sheet, and the disconnected and error states.
- Each capture needs: market, route, state, fixture, test clock, viewport and evidence timestamp.
- Captures of the reference must be kept out of Git unless the owner authorises them.
