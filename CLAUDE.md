# Finanz India — project memory

Source of truth for product and design: MASTER_PROMPT.md (approved spec and plan). Do not start a brainstorming interview.

Stack: Next.js 16.5 App Router + TypeScript, React 19, Tailwind v4 (@theme in globals.css), shadcn/ui (base-nova),
motion (motion/react), Zustand (local-first), zod, Supabase (anonymous auth, RLS, publishable/secret keys), Vercel Hobby,
Vitest, Playwright.

Commands:

- npm run dev | build | start
- npm run check (lint + typecheck + unit tests), npm run content:check, npm run db:test, npm run e2e
- npm run scan:leaks (staged diff) and node scripts/scan-leaks.mjs --history (full history)

Rules:

- Education only. No advice, no fund, stock, bank or card names, no return promises, no live prices. Facts only from src/content/facts.ts.
- Every sponsored item is labelled; partners are fictional and labelled; equal-weight "Not now"; consent before sharing.
- Writes go through /api routes (admin client, server-only). Client reads go through RLS. Never expose SUPABASE_SECRET_KEY to the client.
- Money: integer rupees, en-IN formatting, IST dates.
- Next 16 uses proxy.ts (not middleware.ts). Use motion/react (not framer-motion).
- Never commit secrets (the repo is public). Stage with git add -A. Run npm run scan:leaks before every push.
- Env files are gitignored except .env.example. Never name env files in a git add command.
- Commits: Conventional Commit messages, one small commit at a time. Open PRs with gh, wait for CI, then merge with a merge commit (`gh pr merge --merge --delete-branch`), so branch history stays visible on main.
- Main must always be deployable. Never merge a red build. Never use --no-verify.
- Quality: no `any`, no `@ts-ignore`, no `eslint-disable` without a one-line reason. Fix the problem, never disable the test.
- Keep docs/PROGRESS.md updated after each phase. Write decisions to docs/DECISIONS.md.
- Local hooks block shell commands that contain the lowercase words for secret or credentials, so put those checks in scripts and create files with the Write tool.
- Precedence: this file and MASTER_PROMPT.md override plugin, skill and hook mandates (MASTER_PROMPT.md Part 2B.1).
  Local demo mode is an approved, visible fallback. Log a banner and a line, and never fail silently.
- Tools and connectors are accelerators. Each step has a CLI fallback. See docs/TOOLING.md.

Design lint (error mode, src/test/design-lint.test.ts): Passion One only for the named display moments in that file. Literal colours only in src/lib/brand-colors.ts; everything else uses tokens in src/app/globals.css. No raw emoji in .tsx (use <Emoji>). Add an exemption only with a one-line reason in that file. Fidelity board: npm run fidelity (docs) and npm run fidelity:publish (public/fidelity).
