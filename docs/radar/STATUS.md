# Finanz Radar v100 · release status

Single current index for the rebuild programme. Machine-readable mirror: `docs/radar/progress.json`.
Authoritative per-phase evidence lives in each phase's pull request and in the release ledger kept outside Git.

## Phase state

| Phase   | Scope                                        | State       | Branch                            | PR      |
| ------- | -------------------------------------------- | ----------- | --------------------------------- | ------- |
| P00     | Baseline, release identity and smoke harness | In progress | `radar/p00-reference-and-release` | pending |
| P01–P20 | See the brief                                | Not started | —                                 | —       |

## Current flag state

No Radar feature flag exists yet. The live site serves the existing India experience. P00 adds only `/api/version`, which exposes the commit SHA and environment and nothing else.

## Open risks

- **Reference artifact not captured.** The interactive reference could not be inspected in an automated browser from this session. No pixel or interaction parity is claimed. See `PARITY.md`.
- **Scope.** The brief describes 21 sequential phases. Each needs its own branch, PR, merge commit and verified deployment. This turn delivers P00 only.
- **Old spec in Git.** `MASTER_PROMPT.md` is tracked and describes the earlier product. The brief states it is superseded for product direction. P00 does not yet update that precedence note in `CLAUDE.md` or `AGENTS.md`.
- **Two progress logs.** `PROGRESS.md` (root), `docs/PROGRESS.md` and `docs/IMPLEMENTATION_PROGRESS.md` still disagree. Reconciling them into one index is open work. This file is the new index.
- **Health is cloud-only.** `/api/health` returns 503 in local mode by design, so a local smoke run cannot pass its health check. Production is the only place a full smoke pass is possible.

## Tests run for P00

See `TESTS.md`.
