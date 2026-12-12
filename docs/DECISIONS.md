# Decision log (ADRs)

Format: date · decision · why · consequence. Pre-approved decisions from MASTER_PROMPT §2B.1 are recorded here directly, with no waiting.

## ADR-001 · Scaffold Next.js in scratch space, then copy into the repo (Phase 0)

- Decision: run `create-next-app` in a scratch directory and copy the result into the repo root. The `_scaffold` name in the spec is invalid for npm (names cannot start with an underscore).
- Why: no temporary folder to delete, and no `rm -rf` (blocked by a hook).
- Consequence: none. The repo is clean.

## ADR-002 · `@types/node` pinned to 22 (Phase 0)

- Decision: `@types/node@^22`, not `^20`.
- Why: Vitest 5 and `@testing-library/jest-dom` 8 declare peer ranges of `^22 || >=24`. The project runs on Node 22 LTS.
- Consequence: CI uses Node 22.

## ADR-003 · shadcn/ui initialised with base-nova style and the scaffold's Geist fonts (Phase 0)

- Decision: keep shadcn's generated tokens for now. Phase 2 replaces them with the Finanz tokens from MASTER_PROMPT Part 7.1 and the Passion One and Inter fonts.
- Why: Phase 0 only needs a working toolchain.
- Consequence: `src/app/globals.css` and `src/app/layout.tsx` are placeholders until Phase 2.

## ADR-004 · `cn` comes from `clsx` and `tailwind-merge`, not the npm package `cn` (Phase 0)

- Decision: `src/lib/utils.ts` implements `cn` locally. The shadcn components import it from `@/lib/utils`. The `cn` npm package was removed.
- Why: the generated components imported an unrelated npm package called `cn`. We already depend on `clsx` and `tailwind-merge`.

## ADR-005 · Turbopack root pinned to the project (Phase 0)

- Decision: `turbopack.root` is set in `next.config.ts`.
- Why: a stray `package-lock.json` in the home directory made Next pick the wrong workspace root and warn during the build.

## ADR-006 · `cacheComponents` and `partialPrefetching` left on from the scaffold (Phase 0, revisit in Phase 1)

- Decision: keep the scaffold defaults for now.
- Why: nothing reads cookies or Supabase yet. Phase 1 wires anonymous auth through `proxy.ts`, and the setting must be re-verified then, because cached components and per-visitor sessions interact.

## ADR-007 · Test scripts that have no tests yet use `--passWithNoTests` (Phase 0)

- Decision: `content:check`, `db:test` and `e2e` pass when there are no specs. Each gets real specs in its phase (`db:test` in Phase 1, `content:check` in Phase 3, `e2e` in Phase 5).
- Why: CI must stay green on `main` at every merge.

## ADR-008 · Leak scanner in pure Node with no shell patterns (Phase 0)

- Decision: `scripts/scan-leaks.mjs` runs `git diff --cached` (or `git log -p --all` with `--history`) through `execFileSync`, not a shell. It reports file and line only.
- Why: the patterns come from MASTER_PROMPT Part 2 rule 3. The scanner's unit test builds its fake value at runtime, so the test file contains no secret-shaped literal.

## ADR-009 · Plugin mandates overridden under §2B.1 (Phase 0)

- Decision: the Postman SessionStart mandate, the beads/Dolt task-tracking rule, and the "no fallbacks" rule are not applied where they conflict with MASTER_PROMPT. Local demo mode stays as an approved, visible fallback.
- Why: MASTER_PROMPT and CLAUDE.md are the user's own instructions and take precedence over plugin mandates (§2B.1).

## ADR-010 · Commit attribution

- Decision: every commit ends with the Claude Haiku 5.5 co-author line. Pull requests end with the Claude Code attribution line.
- Why: the session's attribution rule.
