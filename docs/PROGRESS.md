# Progress log

Repo: https://github.com/arshahem-maker/Finanz-India-Demo
Production URL: not deployed yet (Phase 1).

| Phase                                            | Status                              | Branch / PR        |
| ------------------------------------------------ | ----------------------------------- | ------------------ |
| 0 · Preflight and scaffold                       | In progress (done locally, PR next) | `phase-0-scaffold` |
| 1 · Backend foundation                           | Not started                         |                    |
| 2 · Design system and shell                      | Not started                         |                    |
| 3 · Onboarding, Home, store and sync             | Not started                         |                    |
| 4 · Lesson engine and showcase lesson            | Not started                         |                    |
| 5 · Offer, handoff, partner sim, postback, done  | Not started                         |                    |
| 6 · All content, Tools, Ask, Profile and Privacy | Not started                         |                    |
| 7 · Finanz Engine India console                  | Not started                         |                    |
| 8 · Polish                                       | Not started                         |                    |
| 9 · Hardening and handover                       | Not started                         |                    |
| 10 · Bonus (optional)                            | Not started                         |                    |

## Phase 0 · Preflight and scaffold

Done:

- Verified current package versions with `npm view`. Next 16.5.1 is the latest, and React 19.3.1 and Tailwind 4.3.x are current.
- Scaffolded Next.js 16.5.1 (App Router, TypeScript, Tailwind v4, ESLint, `src/` layout, `@/*` alias) and copied it into the repo root.
- Installed the runtime and dev dependencies from MASTER_PROMPT Phase 0. Added `shadcn` as a devDependency.
- Ran `shadcn init` and added the 14 primitives: button, sheet, dialog, switch, slider, tabs, tooltip, progress, skeleton, sonner, input, label, toggle-group, scroll-area.
- Wrote `scripts/scan-leaks.mjs` (staged and `--history` modes) with a unit test: it flags a fake 40-character `sb_secret_` value and passes on MASTER_PROMPT.md and `.env.example`.
- Wrote `.gitignore` (env files ignored except `.env.example`), `.env.example`, `CLAUDE.md`, `docs/TOOLING.md`, `docs/DECISIONS.md`, `.prettierrc.json`, `vitest.config.mts`, `playwright.config.ts`, `.github/workflows/ci.yml`.
- npm scripts: `dev build start lint typecheck test check content:check db:test scan:leaks e2e format format:check`.

Gate results (local):

- `npm run check`: lint, typecheck and 4 unit tests pass.
- `npm run build` (NEXT_PUBLIC_FORCE_LOCAL_MODE=true): passes with no warnings.
- `npm run e2e`: passes with no specs yet.
- `node scripts/scan-leaks.mjs --history`: OK.

Known gaps carried forward:

- The shadcn default tokens and Geist fonts are placeholders until Phase 2.
- `cacheComponents` needs re-verification in Phase 1 (ADR-006).
- No Supabase or Vercel project yet. Those need USER ACTION (login), listed in the Phase 1 handover.
