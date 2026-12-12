# FINANZ INDIA — MASTER BUILD PROMPT FOR CLAUDE CODE

> **Version** 1.1 · updated 11 Dec 2026, 23:55 (Europe/Rome) · for repo `arshahem-maker/Finanz-India-Demo`
> **New in 1.1:** a tooling playbook for skills, plugins and connectors, with rules for plugins whose instructions conflict
> with this plan (Part 2B); database migrations tested on a real Postgres engine (Part 6); brand tokens checked against
> finanzapp.io; a revenue fix for card partners; a database test in CI; a deck kit export; and an optional bonus phase (Phase 10).
> **Goal** Build and deploy a fully functional, production-quality web app (frontend + backend) that shows
> how Finanz — the Milan financial-education app — would launch in India. It doubles as the clickable
> prototype for the Finanz India case task (due **12 Dec 2026**).

---

## PART 1 — MISSION, CONTEXT AND DEFINITION OF DONE

### 1.1 Who you are and what you're building

You are a senior full-stack engineer and product designer working inside this repository. You'll build
**Finanz India**, a mobile-first web app (installable PWA) with:

1. The **India learner app**. It covers onboarding, a personalised home, a lesson engine with interactive cards and quizzes, gamification (kiwis, hearts, streaks), tools, an AI explainer, a profile and a privacy centre.
2. The **partner journey**. A partner offer leads to a consented handoff, then a simulated partner KYC, then a signed postback to Finanz, and finally the user lands back in Finanz. This is how Finanz makes money in India: from partners, never from users.
3. The **Finanz Engine · India console** at `/engine`. This is a B2B dashboard that shows partners the funnel from learner to qualified lead to activated account, plus audience insights and estimated revenue. It mirrors the real Finanz Engine "Customer Intelligence" product.
4. A **desktop presenter mode**. On a laptop, the app renders inside a phone frame, with a side panel listing the 7 journey steps, "designer notes", a QR code to open it on a phone, and a reset button. Reviewers will open the link on laptops, so this matters.

It must feel like a **real Indian fintech product**, not an Italian app with translated text. It must also look
unmistakably like **Finanz**. Quality bar: **functional, fancy, smooth, futuristic, elegant**. Every screen should feel
designed, every interaction should respond within 100 ms, and nothing should look like a template.

### 1.2 The case brief (the requirements behind this app — do not drop any)

Finanz's brief (verbatim requirements, condensed):

- "How do we reach our first 10,000 active users in India in 90 days, and build a path to revenue within 12 months?"
- Constraints: **zero paid marketing** for 90 days; team = one person + one part-timer; **existing Finanz app in English, adapted for India**; **revenue must come from partners (brokers, banks, lenders, brands), not from charging users**; run remotely from Milan.
- **Prototype** requirements: one complete user journey in **5–7 screens**:
  1. **Onboarding**: 2–3 questions that personalise the experience for an Indian user.
  2. **Home**: what the user sees first, and why.
  3. **Lesson**: one short interactive lesson on a topic that matters to the segment, **with a quiz or survey**.
  4. **Partner offer**: a partner product (investing, credit card or loan) with a **clear call to action**.
  5. **Handoff**: what happens when the user taps the CTA.
- "Use the current Finanz app on the App Store or Google Play as a reference for look and feel."
- Deliverable format: **"A shareable link that works without sign-in."**

The reviewer also asked for:
- Real product thinking about the target segment's needs and behaviour.
- A journey "as easy and simple as possible while keeping the Finanz theme", and going "above and beyond".
- Showing how Finanz generates **qualified leads**, converts them through partners, and earns revenue.
- Realistic regulatory awareness.

### 1.3 The strategy this app embodies (use it in copy, notes and the `/about` page)

- **Target segment:** "first-salary" Indians aged **21–27**. That means final-year students with an offer plus people in their first 0–3 years of a formal job. They're English-comfortable and live in urban or tier-1/2 cities. They've just started earning and have usually never invested beyond FD, RD or family gold. Three reasons: their first salary sets their habits; partners pay most for salaried young users; and 18+ only avoids parental-consent rules for children's data under India's DPDP Act.
- **Core insight:** Indian brokers and fund houses don't lack sign-ups. They lack **activated, persistent investors.** Only ~19.3% of demat accounts were active in August 2026, and the SIP stoppage ratio exceeded 100% in March–April 2026. Finanz sells **educated, consented, qualified** users who are more likely to fund an account and keep their SIP running.
- **Lead revenue stream:** investing-account **activations** (broker or MF platform), paid per activated account. Second stream: credit cards for salaried users. B2B upside: AMCs' mandated investor-education budgets (2 bps of daily net assets), sponsoring Finanz learning tracks.
- **Compliance stance:** Finanz is **education only**. It gives no advice, recommendations, return promises or specific fund or stock picks. It shows no live prices, and any market data it uses is lagged by 3 months or more. Every sponsored item is labelled, partners are clearly separate companies, and data is shared only with explicit, recorded consent (DPDP).

### 1.4 Definition of done (all must be true)

- [ ] The production URL (e.g. `https://finanz-india-demo.vercel.app`) loads **without any sign-in, VPN or Vercel login**, verified with an anonymous `curl -I` returning 200 and a Playwright run against prod.
- [ ] On a phone (390×844) and on a laptop (presenter mode), the **7-step journey** works end to end with no errors: Onboarding → Home → Lesson (with quiz) → Partner offer → Consent handoff → Partner KYC (simulated) → Back in Finanz.
- [ ] Progress persists across reloads, using a Supabase anonymous session with a local-first cache.
- [ ] A lead created in the journey shows up in `/engine` within 5 seconds, with its status timeline. No personal data appears in the console.
- [ ] All lessons in §9 exist, pass the content schema tests, and use **only** facts from the Facts Register (§9.6).
- [ ] RLS is enabled on every table, and Supabase security advisors show no ERROR-level findings.
- [ ] `npm run check` (lint + typecheck + unit tests), `npm run db:test` and `npm run e2e` all pass. The history leak scan is clean. CI on GitHub Actions is green.
- [ ] The deck kit exists in `exports/deck/` (7 journey PNGs, the engine PNG and the QR code), and an independent subagent review of the live URL has no open fails.
- [ ] Mobile Lighthouse on `/home` scores ≥ 90 for Performance, Accessibility, Best Practices and SEO. Axe finds no serious or critical issues on the journey screens.
- [ ] `prefers-reduced-motion` is respected. Keyboard navigation and focus states work everywhere.
- [ ] The daily keep-alive cron is configured. If Supabase is unreachable, local demo mode kicks in with a subtle banner, and the journey still completes.
- [ ] `README.md` explains the product, the architecture, how to run it, the env vars, the free-tier notes and the demo script.
- [ ] `docs/PROGRESS.md` is up to date, and a final report is posted (§18).

---

## PART 2 — HOW YOU MUST WORK (operating rules)

1. **Autonomy.** Execute phases in order without waiting for approval, except at the **USER ACTION** points (logins, keys). At those, print a short, numbered instruction and wait.
2. **Git permissions (explicitly granted).** You may **commit, push, create branches, open pull requests and merge them** without asking. Workflow per phase:
   - `git switch -c phase-N-<slug>`, then make small commits with Conventional Commit messages.
   - Push, then open a PR (`gh pr create --fill --base main`).
   - Wait for CI to pass, then merge with a merge commit (`gh pr merge --merge --delete-branch`). Owner decision: keep branch history visible (ADR-028).
   - Then `git switch main && git pull`.
   - If `gh` isn't installed or authenticated, ask the user once to run `gh auth login`. If they can't, commit on `main` and push directly. Never stop progress over PR tooling.
3. **Never commit secrets.** The repo is public. Keep `.env*` in `.gitignore` before the first commit, with `!.env.example` as the one exception. Stage with `git add -A` (never name env files in a `git add` command). Before every push, run `npm run scan:leaks`, which runs `node scripts/scan-leaks.mjs`, and abort on any match. Write that script in Phase 0 with the Write tool. It reads the added lines of `git diff --cached` (or of the whole history with `--history`, via `git log -p --all`) and exits 1 if any line matches a **real-looking value**:
`sb_secret_[A-Za-z0-9_-]{20,}`, a full JWT `eyJhbGciOi[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}`, a Google key `AIza[0-9A-Za-z_-]{35}`, or `^\s*(PARTNER_WEBHOOK_SECRET|CRON_SECRET|SUPABASE_SECRET_KEY|GEMINI_API_KEY)\s*=\s*[^\s#]+`.
These patterns deliberately ignore the placeholders in this file, `.env.example` (empty values) and the script's own source, so the scan has no false positives. Add a unit test that proves it: it flags a fake 40-character `sb_secret_` value and passes on `MASTER_PROMPT.md` and `.env.example`. It never prints the matched value, only the file and line. CI runs it with `--history` too. Part 2B.1 explains why the patterns live inside a script and not on the command line.
4. **Verify, don't assume.** For every library, check the installed version and read its current docs before using APIs, because training data may be stale. Known current facts as of 11 Dec 2026:
   - Next.js **16.5** is the latest version, released 2 Dec 2026. A security patch is scheduled for 15 Dec 2026.
   - In Next 16, `middleware.ts` is renamed **`proxy.ts`** (export `proxy`, Node runtime).
   - Supabase recommends **publishable (`sb_publishable_…`) and secret (`sb_secret_…`) keys**. The legacy `anon` and `service_role` keys are deprecated by the end of 2026.
   - Tailwind is **v4** (CSS-first `@theme`, no `tailwind.config.js`). shadcn/ui uses Tailwind v4 with `tw-animate-css`.
   - The animation library is **`motion`**, imported from `motion/react`, not `framer-motion`.
   - Node ≥ 20.9 is required by Next 16. Use Node 22 or 24 LTS.
5. **No invented facts.** Any number, statistic, rule or regulation in user-facing copy must come from the **Facts Register (§9.6)** or be marked *illustrative*. If you need a fact that isn't there, write `TODO(fact)` in a code comment and use neutral wording. Never make up sources.
6. **Compliance rules (hard).** No investment advice, no "best fund" or specific scheme names, no stock tickers, no return promises, no guarantees, no live prices. Every sponsored placement is labelled "Sponsored" and "Demo partner". Every partner is fictional and labelled fictional. No dark patterns: equal-weight "Not now" options, no pre-ticked optional consents, no fake urgency.
7. **Keep a log.** Create `docs/PROGRESS.md`. After each phase, append what was done, decisions made, known gaps and the URLs. Create `CLAUDE.md` with stack, commands and rules (a condensed version of Parts 2, 5 and 7), so future sessions load it automatically.
8. **Quality gates per phase.** Run `npm run check` and the relevant e2e specs before every merge. Fix the problem, never disable the test. No `any`, no `// @ts-ignore`, no `eslint-disable` without a one-line reason.
9. **Main is always deployable.** Vercel deploys `main` to production. Never merge a red build.
10. **Time-box.** The case is due 12 Dec 2026. The order of phases is chosen so that after **Phase 5** a complete, polished journey is live. If time runs short, follow the **cut lines** in §17.
11. **Ask the user only when blocked.** Phrase each question so it can be answered in one word or one paste.
12. **Use the tooling playbook (Part 2B).** Skills, plugins and connectors speed you up and raise quality. None of them is a
    dependency: every step has a command-line or code fallback.

---

## PART 2B — TOOLING PLAYBOOK: SKILLS, PLUGINS AND CONNECTORS

Arsh's Claude account has a very large plugin set, and Claude Code may also see connectors from his claude.ai account. Use the
good ones deliberately. Neutralise the ones that would derail an unattended build.

### 2B.1 Precedence (binding)

This file and `CLAUDE.md` are **Arsh's own instructions**. The plugins that inject the strongest rules at session start
(superpowers, beads-superpowers, SoloFounder, Postman) all state that the user's instructions (CLAUDE.md, direct requests) take
precedence over their skills. So where any plugin, skill or hook mandate conflicts with this file, **this file wins**. Resolve the known conflicts like this:

| If a plugin or hook tells you to… | Do this instead |
|---|---|
| Brainstorm, run a "flow composer", design-and-plan, or ask clarifying questions before building | Already done. **`MASTER_PROMPT.md` is the approved spec and plan.** Name it as your spec and go straight to Phase 0. Don't start an interview. |
| Track tasks only in beads (`bd`) or Dolt, and treat TodoWrite / task lists as forbidden | Use Claude Code's built-in todo list plus `docs/PROGRESS.md`. Don't install beads or Dolt. |
| Obey "NO FALLBACKS / NO SILENT FAILURES" | Local demo mode (§5.2.3) is an **approved, visible** degradation path: a banner, a data-mode badge and a log line. It is not silent, so keep it. Errors everywhere else must still surface. |
| Run a DAST scan (HawkScan) after every change | Run it **once**, in Phase 9, and only if Docker is running and a HawkScan API key is already configured. Otherwise skip it and note that in `docs/PROGRESS.md`. |
| Log in to Semgrep Guardian, or flag every command as "not logged in" | It's optional. Ask Arsh once: "Log in to Semgrep (free) now? yes/skip". On "skip", ignore the notices. A notice that fires *after* a command doesn't undo it, so verify the result and continue. |
| Offer an ADR and wait for confirmation | Write ADRs straight into `docs/DECISIONS.md`. They are pre-approved. |
| Route API work through a Postman workflow, or other domain-specific mandates (Databricks, Snowflake, Odoo…) | Not relevant to this stack. Skip. |
| Run its own multi-phase UI process (ui-consistency, design-steward…) | You may use its checklists. Never stop to ask questions this file already answers. |

**Command guards (seen live while preparing this file).** At least one installed hook rejects any shell command that contains the
lowercase words `secret` or `credentials`, and any `git add`/`git commit` line that mentions `.env`. Another hook may block destructive
commands such as `rm -rf`. Work *with* these guards; never try to defeat them:
- Stage with `git add -A`; `.gitignore` already protects env files.
- Keep the words "secret" and "credentials" out of commit messages, branch names and command lines. Uppercase env var names
  (`SUPABASE_SECRET_KEY`, `CRON_SECRET`) don't trigger it.
- Put any check that needs those words inside a script file written with the Write tool, then run the script by name
  (`npm run scan:leaks`).
- Create and edit files with the Write and Edit tools, never with shell heredocs or `echo >`. File contents such as
  `.env.example` and `CLAUDE.md` contain the guarded words, so a shell write would be blocked.
- If a guard blocks deleting a folder (e.g. `_scaffold`), leave it, add it to `.gitignore`, and list it in the final report
  for Arsh to delete.
- Never use `--no-verify`, and never disable, uninstall or edit a plugin yourself.

### 2B.2 Inventory first (Phase 0, 3 minutes)

List the skills you have (they appear in your skill list) and the MCP servers that are connected (`claude mcp list`, or the tools
you can see). Write `docs/TOOLING.md`: a table with columns *tool · available? · used for · fallback*, filled from §2B.3. From then on,
check that table instead of guessing.

### 2B.3 Tool map (use when available; the fallback always works)

| Need | Use if available | Fallback |
|---|---|---|
| Distinctive, non-template UI | Load the `frontend-design` skill before Phase 2. In Phase 8, run `make-interfaces-feel-better`, `web-animation-design` and `emil-design-engineering` (audit-suite), then an anti-"AI slop" check (`slop-patterns:check-ui`, `uxkin:no-ui-slop` or `hzblj-skills:unslop`) | The design spec in Part 7 |
| React / Next.js performance | `vercel-react-best-practices` (audit-suite or vercel plugin) or a `nextjs-patterns` skill | §14 performance budget |
| Supabase | Skills `supabase:supabase` and `supabase:supabase-postgres-best-practices`. **Supabase MCP**: `get_advisors` (security **and** performance) after every migration, `get_logs` when debugging, `generate_typescript_types` | CLI (`npx supabase …`) plus Arsh pasting the dashboard Advisors page |
| Vercel | Vercel plugin skills (CLI, env vars, cron/schedules, deployments). **Vercel MCP**: build logs for failed deploys, `get_runtime_errors`, and `get_project` to confirm Deployment Protection doesn't cover production | `npx vercel …` plus the `curl -sI` public-access check |
| GitHub | `gh` CLI (primary) | GitHub MCP |
| Visual QA in a real browser | **Playwright MCP** or **Chrome DevTools MCP**: screenshots at 390×844 and 1440×900, console errors, network, and a Lighthouse audit (`lighthouse_audit`) | The Playwright e2e suite plus `npx lighthouse <url> --form-factor=mobile` with `CHROME_PATH` pointing at Playwright's Chromium |
| Accessibility | `a11y-enforcer` skills (`a11y-check`, `contrast`) | The axe e2e spec plus `npm run contrast:check` |
| Charts on `/engine` | A `dataviz` skill if listed | §8.12 spec |
| Security review | One pass in Phase 9 with whichever is available: `securitymaxxing:ship-check`, the `claude-security` skill, or a built-in security review command | The Phase 9 hardening checklist |
| Independent review | **A fresh subagent** that hasn't seen the build reviews the live URL against §1.2, §1.4 and the compliance rules, and returns a pass/fail list. Native to Claude Code, so always available | — |
| Speed | **Subagents in parallel** for independent work with clear file ownership. Example: in Phase 6, one subagent per learning path writes `src/content/lessons/*.ts` while you build Tools and Profile. Re-run `content:check` after merging their output | Do it sequentially |
| Promo film (Phase 10, bonus) | `remotion` skills (create, render, best-practices). Remotion is free for individuals, including commercial use | The Playwright walkthrough video from the deck kit |

### 2B.4 Considered and deliberately not used (record this in `docs/DECISIONS.md`)

- **AI app builders** (Lovable, v0, Base44, Floot, Macaly): they generate code outside this repo, spend credits, and blur the
  point of the exercise, which is to show Arsh's own product thinking.
- **Third-party analytics and monitoring** (PostHog, Sentry, Datadog, Amplitude, Honeycomb): the product promises first-party,
  consent-based data and "partners never see your answer". Adding processors contradicts that and DPDP data minimisation.
  The `events` table and `/engine` already do the job.
- **Credit-metered AI generators** for voice and images (ElevenLabs, Canva, Figma AI): they cost credits and add licence
  questions. Hand-built SVG illustrations stay sharper, smaller and on-brand.
- **Stripe, Resend, Twilio, WhatsApp APIs**: the prototype takes no payments, sends no email and sends no messages. Those flows
  are simulated by design and labelled as such.

---

## PART 3 — WHAT FINANZ IS TODAY (deep analysis — reproduce its DNA)

### 3.1 Product (from the App Store listing, website and Finanz Engine page, checked 11 Dec 2026)

- **"Finanz: Learn to Invest — The Guide for New Investors"**, by NOVA CAPITAL SRL SB (Milan). iOS and Android, free with in-app purchases. App Store rating 4.9 from 109 ratings; site claims a 4.7 store average. Version 2.2.36. English plus 68 languages.
- **Positioning:** learn personal finance, stocks, ETFs and saving in **5 minutes a day**, game-like, "Duolingo of money". Claims **500,000+ new investors trained**; the case brief says 600k+ and 10M+ reached via partners. **Education only**: no advice, no promised returns, no recommendations of where to put money.
- **Academy:** hundreds of short lessons on a **personalised path**, from basics to shares, **mutual funds, SIPs**, ETFs and advanced topics. **Quizzes with immediate feedback.** **Kiwis** (🥝) are collected while studying and can be turned into gifts. New content weekly. A beginners' community.
- **Lives:** a hearts system (💚). The free tier waits for lives to recharge; Premium gives unlimited lives and exclusive video courses.
- **Streaks**, saveable after a missed day. **Invite 3 friends → 30 days premium.** Lessons can be **added to your calendar**. Lessons and news can be **shared as images**. Links open in-app.
- **Finanz AI:** a chatbot for finance questions with real-time answers, and a movable AI button inside lessons.
- **News:** explains financial and economic news, e.g. a "Best & Worst" list of companies with % change.
- **Premium:** Finanz PRO at $7.99/month or $69.99/year. **In India, users must never be charged.** Unlimited learning is free; hearts refill through practice, never through payment.
- **Finanz Engine (B2B):** "Financial education for your clients". Embedded via **web-view**, launches "in a few days". Promises: increase conversions, trust, engagement and retention, and reduce time-to-action. **Customer Intelligence**: "see instantly when your client is ready for your products" (dashboard: share of investing users, category trends, education level, top financial goals, age distribution). Clients include Crédit Agricole Italia, Credem Euromobiliare Private Banking and Gimme5 (broker). GDPR, ISO/IEC 27001, OECD/INFE guidelines.

### 3.2 Visual language (observed on finanzapp.io and the in-app mockups)

**Machine-checked on 11 Dec 2026** with an automated brand extraction of finanzapp.io: primary `#88E649`, secondary `#BFF29C`,
text and links `#17380E`, page `theme-color` `#17380e`, headings Passion One, body Inter at 18px, base border radius **20px**,
primary button glow `rgba(136,230,73,.5) 0 2px 90px`, and a secondary white button with an inset highlight
`inset 0 1px 0 rgba(255,255,255,.8)` and shadow `0 3px 12px rgba(0,0,0,.18)`. Logo: `https://finanzapp.io/img/logo-white.svg`.
Tone: playful, high energy. The details below come from screenshots of the site and app.

- **Colours:**
  - Primary lime `#88E649` (buttons, accents).
  - Light lime `#BFF29C` and tint `#EAF9DD` / `#F1FBEA` (chips, selected answers, section tags).
  - Deep forest text and backgrounds `#17380E`.
  - Hero gradient: deep green `#0E2A07` → `#1E7A12`, radial glow top-right.
  - Mid green `#0A8A00`–`#1C8C12` for big cards.
  - White surfaces for lesson and quiz screens.
- **Typography:** **Passion One** for headings, ALL CAPS, heavy, tight leading ("KNOW YOUR MONEY, CHOOSE YOUR LIFE"). **Inter** for body (16–18px, relaxed leading). Section tags are small uppercase lime-green labels on pale-lime pills ("A SIMPLE SOLUTION").
- **Buttons:** fully rounded lime pills, dark green text, soft lime glow (`box-shadow: 0 2px 90px rgba(136,230,73,.5)`). In-app, a full-width lime "Continue" button sits at the bottom.
- **In-app chrome:**
  - Top-right pills: `5 💚` (hearts) and `18,000 🥝` (kiwis) with thin borders, plus a profile icon.
  - Home has **story-style circular category bubbles** with illustrated icons and lime rings ("Your news", "Curiosity", "Market", "Global").
  - A big **dark-green rounded card** with a spotlight illustration, "Your personal journey" and a lime "Start your journey!" button.
- **Lesson screen:** an X (close) at top-left, a thin progress bar, a title with emoji ("👋 Welcome!"), text in a pale-lime rounded panel, an illustration and a bottom "Continue". **Quiz:** a "📚 TEST YOURSELF" pill, an emoji illustration, the question, options as rounded outlined buttons (selected = pale-lime fill with green border), then "Continue".
- **Results screen:** full **dark green**, a flat lime/pale-green **target with arrow** illustration, **"YOUR RESULTS"** in lime Passion One, and two outlined stat pills: `🎯 66% Correct answers` and `🥝 65 Kiwi earned`.
- **Illustrations:** flat, lime/pale-green/deep-green palette (target, rocket "ARE YOU READY TO START?", pie "INTERACTIVE LEARNING"), plus photographic mascots (a cat in a green blazer reading a newspaper). **Do not copy their mascot photos.** Draw original flat SVG illustrations in the same palette.
- **AI chat:** a dark green background, white rounded bubbles for Finanz AI with a sparkle avatar in a green circle, and darker green bubbles for the user.
- **Tone:** playful, high energy, warm, jargon-free, short sentences, motivational ("Your future starts with a CHOICE").

**Logo:** first try to download `https://finanzapp.io/img/logo-white.svg` into `public/brand/finanz-logo-white.svg`. Also derive a deep-green version by changing the fill. If the download fails, render the wordmark `FINANZ` in Passion One, uppercase, with tight tracking. This is Finanz's own case prototype, so using its name and logo is appropriate. Add a small "Prototype — not an official Finanz release" label in the presenter panel and on `/about`.

---

## PART 4 — PRODUCT SPEC: INDIA-NATIVE BEHAVIOUR

Things that make it feel Indian (apply them everywhere):

- **Money formatting:** `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })` → `₹1,00,000`. Add a helper that says amounts in words (`₹1.2 lakh`, `₹3.4 crore`) for big illustrative results. **Store money as integer rupees.** Paise aren't needed here.
- **Time:** all dates in **IST** (`Asia/Kolkata`). Streak days roll over at IST midnight.
- **Concepts:** UPI and **UPI AutoPay**, PAN, Aadhaar-linked mobile, **DigiLocker** e-KYC, penny-drop bank verification, nominee, CTC vs in-hand, PF, salary day, sending money home, festival bonus, first credit card and credit score (CIBIL-style 300–900).
- **Everyday examples:** chai, office lunch, Swiggy/Zomato-style food orders (no brand names in copy, say "food delivery"), rent in Bengaluru/Pune/Hyderabad, an IPL weekend, a Diwali bonus, a new phone on EMI.
- **Language:** English (the brief says the app is in English). Add a light Hinglish touch only in celebratory micro-copy, used sparingly: "Shabaash!", "Chalo, let's go", "Ek dum sahi". Never use stereotypes.
- **Trust signals:** "Education only" badge, "SEBI rules: we don't give tips" explainer, and a scam-shield content track (fake tip groups, UPI frauds, checking SEBI registration).

---

## PART 5 — TECH STACK (all free) AND ARCHITECTURE

### 5.1 Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16.5 (App Router, TypeScript, Turbopack)** | Best on Vercel; server routes give us a backend; SSR for SEO and OG images |
| UI | **React 19**, **Tailwind CSS v4**, **shadcn/ui** (Radix), **lucide-react** | Fast, accessible, fully themeable to Finanz |
| Motion | **`motion`** (`motion/react`), `canvas-confetti` | Springs, shared layout transitions, gestures |
| State | **Zustand** with `persist` (localStorage) | Local-first instant UI that syncs to Supabase |
| Validation | **zod** | Content schema, API payloads |
| Backend | **Supabase** (Postgres 17, Auth with **anonymous sign-ins**, RLS) + Next.js Route Handlers | Free; anonymous auth gives "no sign-in" while still persisting data |
| Charts | **Recharts** (React 19 compatible; verify) | Engine console |
| Search | **MiniSearch** | Offline retrieval for Finanz AI |
| Optional LLM | **Google Gemini API free tier** (AI Studio key, no card) via REST | Smarter Finanz AI; the app works fully without it |
| QR | `qrcode` | Presenter panel |
| Fonts | `next/font/google`: **Passion One** (400/700/900), **Inter** (variable) | Self-hosted at build, zero cost |
| Tests | **Vitest** + Testing Library, **Playwright** + `@axe-core/playwright`, **PGlite** (dev only) | Unit, e2e, accessibility, and migrations tested on real Postgres in CI with no cloud dependency |
| CI | **GitHub Actions** (free for public repos) | Lint, typecheck, unit, build, e2e |
| Hosting | **Vercel Hobby** + Vercel Cron (daily) | Free |
| Package manager | **npm** | Least friction on any machine |

Do **not** add paid services, analytics SDKs, ad SDKs or trackers. Analytics are first-party (the `events` table).

### 5.2 Architecture principles

1. **Local-first, server-of-record.** Every user action updates the Zustand store immediately (UI ≤ 16 ms). A sync layer then sends the action to a Next.js Route Handler, which validates it and writes to Supabase with the **secret key**. The server is authoritative for kiwis, hearts and lead status, and its response reconciles the store. Reads for the user's own data go through the browser Supabase client under **RLS**.
2. **Anonymous by default.** On first load, call `supabase.auth.signInAnonymously()` **from the browser**. That keeps per-IP rate limits per visitor, and Supabase recommends dynamic rendering because of metadata caching. A DB trigger creates the `profiles` and `user_stats` rows. There's no login wall anywhere.
3. **Demo resilience.** A `DataMode` of `'cloud' | 'local'`. If the env vars are missing, `/api/health` fails, or anonymous sign-in fails twice, the app switches to `local` mode. Everything then runs on localStorage, with the same simulated partner journey, and a small banner says "Offline demo mode — progress saved on this device". **E2E tests run in local mode for determinism.** One smoke test runs in cloud mode against production.
4. **Content as code.** Lessons, paths, glossary, partner copy and designer notes live in typed TypeScript under `src/content/`, validated by zod in unit tests. Partners and offers also exist in the DB (seeded), so leads have foreign keys. Code copy and DB rows share the same IDs.
5. **Every write is validated twice.** zod in the route handler, then constraints and checks in Postgres.
6. **No PII in analytics or the console.** Lead references are random codes. The engine console reads only aggregate SQL functions with k-anonymity (buckets under 5 show as "<5" in live mode).

### 5.3 Folder structure (create exactly this, then adapt only with reason)

```
/ (repo root)
├─ MASTER_PROMPT.md            ← this file (keep)
├─ CLAUDE.md                   ← condensed rules for future sessions
├─ README.md
├─ .env.example
├─ vercel.json                 ← cron
├─ .github/workflows/ci.yml
├─ docs/
│  ├─ PROGRESS.md
│  ├─ DEMO_SCRIPT.md           ← 2-minute walkthrough for reviewers
│  ├─ DECISIONS.md             ← short ADR log
│  └─ TOOLING.md               ← skills/plugins/connectors inventory (§2B.2)
├─ scripts/
│  ├─ scan-leaks.mjs           ← pre-push and CI leak scan (Part 2 rule 3)
│  └─ export-deck.ts           ← deck kit (Phase 9)
├─ exports/deck/               ← deck-kit PNGs (committed) and videos (gitignored)
├─ supabase/
│  ├─ config.toml
│  ├─ migrations/
│  │  ├─ 0001_init.sql
│  │  ├─ 0002_engine_functions.sql
│  │  └─ 0003_seed_demo_partners.sql
│  └─ tests/
│     ├─ stub.sql              ← Supabase auth stand-in (§14)
│     └─ migrations.test.ts    ← db:test on PGlite
├─ public/
│  ├─ brand/                   ← logo svgs, app icons (192/512/maskable), og fallback
│  └─ illustrations/           ← only if exported; prefer inline SVG components
├─ e2e/
│  ├─ journey.spec.ts
│  ├─ engine.spec.ts
│  ├─ a11y.spec.ts
│  └─ prod-smoke.spec.ts
└─ src/
   ├─ proxy.ts                 ← Next 16 proxy: Supabase session refresh + security headers
   ├─ app/
   │  ├─ layout.tsx            ← fonts, theme, PresenterShell, Toaster
   │  ├─ globals.css           ← Tailwind v4 @theme tokens (see §7)
   │  ├─ manifest.ts           ← PWA manifest
   │  ├─ opengraph-image.tsx   ← next/og share card
   │  ├─ page.tsx              ← redirects: onboarded? /home : /start
   │  ├─ start/page.tsx        ← welcome + 3 questions + plan reveal
   │  ├─ (app)/layout.tsx      ← app chrome: top pills + bottom nav
   │  ├─ (app)/home/page.tsx
   │  ├─ (app)/learn/page.tsx  ← path map
   │  ├─ (app)/tools/page.tsx  + tools/[tool]/page.tsx
   │  ├─ (app)/ask/page.tsx    ← Finanz AI
   │  ├─ (app)/profile/page.tsx + profile/privacy/page.tsx
   │  ├─ lesson/[lessonId]/page.tsx      ← full-screen player (no bottom nav)
   │  ├─ lesson/[lessonId]/results/page.tsx
   │  ├─ offer/[offerId]/page.tsx
   │  ├─ handoff/[offerId]/page.tsx      ← consent sheet as a page on small screens
   │  ├─ partner/[partnerId]/[ref]/page.tsx  ← simulated partner KYC (different brand)
   │  ├─ done/[ref]/page.tsx             ← back in Finanz
   │  ├─ engine/page.tsx                 ← Finanz Engine · India console
   │  ├─ about/page.tsx                  ← strategy + facts + prototype disclaimer
   │  ├─ privacy/page.tsx, terms/page.tsx
   │  └─ api/
   │     ├─ health/route.ts
   │     ├─ sync/route.ts                ← batched actions (onboarding, lesson events)
   │     ├─ lessons/complete/route.ts
   │     ├─ consents/route.ts
   │     ├─ leads/route.ts               ← create lead (requires consent id)
   │     ├─ leads/[ref]/route.ts         ← read own lead + timeline
   │     ├─ simulator/partner-event/route.ts ← acts as the partner: signs + calls postback
   │     ├─ partner/postback/route.ts    ← HMAC-verified webhook (the "real" integration point)
   │     ├─ ask/route.ts                 ← Finanz AI
   │     ├─ nudges/route.ts
   │     ├─ calendar/[kind]/route.ts     ← .ics generator
   │     ├─ me/export/route.ts           ← DPDP: download my data
   │     ├─ me/delete/route.ts           ← DPDP: erase me
   │     ├─ engine/overview/route.ts     ← wraps SQL aggregates (cache 5s)
   │     └─ cron/keepalive/route.ts      ← daily (Vercel Cron) + anon cleanup
   ├─ components/
   │  ├─ ui/                   ← shadcn primitives (themed)
   │  ├─ brand/                ← Logo, Kiwi icon, Heart icon, StatPill, SectionTag, LimeButton
   │  ├─ illustrations/        ← Target, Rocket, Seedling, Shield, Card, Calendar, Piggy, Spotlight, Coins…
   │  ├─ presenter/            ← PresenterShell, DeviceFrame, JourneySteps, DesignerNote, QrPanel
   │  ├─ lesson/               ← Player, ProgressBar, cards/* (one component per card type)
   │  ├─ home/, offer/, handoff/, partner-sim/, engine/, ask/, tools/
   │  └─ motion/               ← PageTransition, SpringPress, NumberTicker, ConfettiBurst, AuroraBackground
   ├─ content/
   │  ├─ schema.ts             ← zod schemas for lessons/paths/cards
   │  ├─ facts.ts              ← Facts Register (source of truth for any stat)
   │  ├─ paths.ts              ← learning paths
   │  ├─ lessons/*.ts          ← one file per lesson
   │  ├─ glossary.ts
   │  ├─ partners.ts           ← fictional partners + offers copy
   │  ├─ designer-notes.ts
   │  └─ personalization.ts    ← stage × goal × income → plan
   ├─ lib/
   │  ├─ supabase/{browser.ts,server.ts,admin.ts,proxy.ts,database.types.ts}
   │  ├─ store/{app-store.ts,sync.ts,data-mode.ts}
   │  ├─ money.ts              ← en-IN formatting, lakh/crore words
   │  ├─ sip.ts                ← SIP future value maths (pure, tested)
   │  ├─ gamification.ts       ← kiwis, hearts, streak rules (pure, tested)
   │  ├─ eligibility.ts        ← offer eligibility rules (pure, tested)
   │  ├─ lead-machine.ts       ← lead state machine (pure, tested)
   │  ├─ hmac.ts               ← sign/verify postbacks (tested)
   │  ├─ ics.ts                ← calendar files (tested)
   │  ├─ ist.ts                ← IST date helpers (tested)
   │  ├─ compliance.ts         ← banned-phrase checker for AI output + content tests
   │  ├─ analytics.ts          ← track(name, props) → batched to /api/sync
   │  ├─ synthetic.ts          ← seeded synthetic cohort for /engine (deterministic)
   │  └─ haptics.ts            ← navigator.vibrate guard
   └─ test/                    ← vitest setup + unit tests colocated as *.test.ts
```

### 5.4 Environment variables (`.env.example`, committed without values)

```
NEXT_PUBLIC_SITE_URL=                 # e.g. https://finanz-india-demo.vercel.app
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY= # sb_publishable_...
SUPABASE_SECRET_KEY=                  # sb_secret_...  (server only, NEVER NEXT_PUBLIC)
PARTNER_WEBHOOK_SECRET=               # 32+ random bytes hex (openssl rand -hex 32)
CRON_SECRET=                          # 32+ random bytes hex (Vercel sends it as Bearer to cron)
GEMINI_API_KEY=                       # optional, free from Google AI Studio
GEMINI_MODEL=                         # optional, a free-tier Flash model id verified at build time
NEXT_PUBLIC_FORCE_LOCAL_MODE=false    # true = skip Supabase entirely (used by e2e)
```

Server code must throw at import time if `SUPABASE_SECRET_KEY` is ever referenced from a client module. Use the
`server-only` package in `lib/supabase/admin.ts`.

If the project exposes only legacy keys, use the anon key as the publishable value and the service_role
key as the secret value, keeping the same variable names. Note this in `docs/DECISIONS.md`.

---

## PART 6 — DATABASE (Supabase, Postgres 17) — write these migrations

> **Tested before handover.** On 11 Dec 2026 all three migrations below were executed on a real Postgres engine
> (PGlite, Postgres compiled to WebAssembly) with a stub of Supabase's `auth` schema and roles. **26 of 26 checks passed:**
> every table has RLS, every function pins `search_path`, every foreign key is indexed, the signup trigger works, users see
> only their own rows, the `events` table is unreadable by clients, `engine_overview` returns the full contract as `anon`
> with cumulative funnel, k-anonymity masking and revenue maths, and only the service role can run the cleanup function.
> **Copy them verbatim.** If the live `npx supabase db push` reports an error, make the smallest fix, log it in
> `docs/DECISIONS.md`, and keep the migration test (§14) passing.
>
> Apply with the Supabase CLI (`npx supabase db push`). Policies use `(select auth.uid())` for performance.
> All user writes go through server routes using the server-only key, which bypasses RLS. Client reads are RLS-protected.

### 6.1 `0001_init.sql`

```sql
-- gen_random_uuid() is built into Postgres 13+, so no extension is needed.

-- Helpers
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- PROFILES -------------------------------------------------------------
create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text check (display_name is null or char_length(display_name) between 1 and 40),
  stage         text check (stage in ('student','first_job','experienced','self_employed')),
  goal          text check (goal in ('first_sip','emergency_fund','credit_score','payday_gap','salary_slip')),
  income_band   text check (income_band in ('lt_25k','25k_50k','50k_1l','gt_1l','undisclosed')),
  is_adult      boolean not null default false,
  payday        smallint check (payday between 1 and 31),
  onboarded_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

-- GAMIFICATION STATS ------------------------------------------------------
create table public.user_stats (
  user_id         uuid primary key references auth.users(id) on delete cascade,
  kiwis           integer  not null default 0 check (kiwis >= 0),
  xp              integer  not null default 0 check (xp >= 0),
  hearts          smallint not null default 5 check (hearts between 0 and 5),
  hearts_refill_at timestamptz,
  streak_count    integer  not null default 0 check (streak_count >= 0),
  streak_best     integer  not null default 0 check (streak_best >= 0),
  streak_freezes  smallint not null default 1 check (streak_freezes between 0 and 3),
  last_active_on  date,                       -- IST calendar date
  badges          text[]   not null default '{}',
  updated_at      timestamptz not null default now()
);
create trigger trg_stats_updated before update on public.user_stats
  for each row execute function public.set_updated_at();

-- Auto-create rows for every new auth user (including anonymous)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  insert into public.user_stats (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- LEARNING --------------------------------------------------------------
create table public.lesson_progress (
  user_id       uuid not null references auth.users(id) on delete cascade,
  lesson_id     text not null check (char_length(lesson_id) <= 64),
  status        text not null check (status in ('started','completed')),
  best_score    numeric(5,2) check (best_score between 0 and 100),
  attempts      integer not null default 1 check (attempts >= 1),
  kiwis_earned  integer not null default 0 check (kiwis_earned >= 0),
  started_at    timestamptz not null default now(),
  completed_at  timestamptz,
  primary key (user_id, lesson_id)
);
create index on public.lesson_progress (completed_at);

create table public.quiz_answers (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  lesson_id    text not null,
  question_id  text not null,
  choice_id    text not null,
  is_correct   boolean,                 -- null for polls/surveys
  created_at   timestamptz not null default now()
);
create index on public.quiz_answers (lesson_id, question_id);

-- PARTNERS & OFFERS (public, fictional demo partners) ---------------------
create table public.partners (
  id            text primary key,                         -- e.g. 'peepal-invest'
  name          text not null,
  category      text not null check (category in ('investing','credit_card')),
  legal_name    text not null,
  reg_label     text not null,                            -- e.g. 'SEBI Reg. No.'
  reg_number    text not null,                            -- clearly fictional, e.g. 'INZ000DEMO01'
  brand_color   text not null,
  cpa_inr       integer not null check (cpa_inr >= 0),    -- assumption, shown in /engine
  payout_event  text not null check (payout_event in ('activated','account_opened','card_approved')),
  is_fictional  boolean not null default true,
  active        boolean not null default true
);

create table public.offers (
  id            text primary key,                         -- e.g. 'peepal-first-sip'
  partner_id    text not null references public.partners(id),
  product       text not null check (product in ('investing','credit_card')),
  path_id       text not null,                            -- learning path that qualifies for it
  active        boolean not null default true,
  sort          smallint not null default 0
);

-- CONSENTS (append-only, DPDP) ---------------------------------------------
create table public.consents (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  purpose         text not null check (purpose in ('partner_share','nudges','product_analytics')),
  partner_id      text references public.partners(id),
  granted         boolean not null,
  fields          text[] not null default '{}',           -- e.g. {'name','mobile'}
  notice_version  text not null,                          -- e.g. 'in-2026-12-v1'
  created_at      timestamptz not null default now()
);
create index on public.consents (user_id, created_at desc);

-- LEADS ---------------------------------------------------------------------
create table public.leads (
  id             uuid primary key default gen_random_uuid(),
  ref_code       text not null unique check (ref_code ~ '^FZ-[A-Z0-9]{8}$'),
  user_id        uuid not null references auth.users(id) on delete cascade,
  offer_id       text not null references public.offers(id),
  partner_id     text not null references public.partners(id),
  status         text not null check (status in
                   ('created','handed_off','kyc_started','account_opened','activated','abandoned','rejected')),
  qualification  jsonb not null default '{}'::jsonb,      -- {lessons_done, path_score, readiness, intent}
  consent_id     uuid references public.consents(id),
  shared_fields  text[] not null default '{}',            -- names only; never values
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index on public.leads (partner_id, status);
create index on public.leads (created_at);
create trigger trg_leads_updated before update on public.leads
  for each row execute function public.set_updated_at();

create table public.lead_events (
  id           bigint generated always as identity primary key,
  lead_id      uuid not null references public.leads(id) on delete cascade,
  from_status  text,
  to_status    text not null,
  source       text not null check (source in ('app','partner_postback','simulator','system')),
  meta         jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now()
);
create index on public.lead_events (lead_id, created_at);

-- NUDGES (simulated WhatsApp / calendar) ------------------------------------
create table public.nudges (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  kind           text not null check (kind in ('sip_day','streak','kyc_resume','payday')),
  channel        text not null check (channel in ('whatsapp_sim','calendar','in_app')),
  scheduled_for  timestamptz,
  status         text not null default 'scheduled' check (status in ('scheduled','sent_sim','cancelled')),
  created_at     timestamptz not null default now()
);

-- FIRST-PARTY ANALYTICS -------------------------------------------------------
create table public.events (
  id          bigint generated always as identity primary key,
  user_id     uuid references auth.users(id) on delete cascade,
  name        text not null check (char_length(name) <= 64),
  props       jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index on public.events (name, created_at);

-- AI usage limiter ----------------------------------------------------------
create table public.ai_usage (
  user_id  uuid not null references auth.users(id) on delete cascade,
  day      date not null,
  count    integer not null default 0 check (count >= 0),
  primary key (user_id, day)
);

-- Indexes on foreign keys (Supabase advisor: unindexed_foreign_keys; leads.user_id also backs RLS)
create index on public.quiz_answers (user_id);
create index on public.offers (partner_id);
create index on public.consents (partner_id);
create index on public.leads (user_id);
create index on public.leads (offer_id);
create index on public.leads (consent_id);
create index on public.nudges (user_id);
create index on public.events (user_id);

-- Explicit table grants. Supabase usually grants these by default, but stating them keeps
-- client reads working on projects where public tables aren't exposed automatically.
-- RLS below still decides which rows each role can see.
grant select on public.profiles, public.user_stats, public.lesson_progress, public.quiz_answers,
                public.consents, public.leads, public.lead_events, public.nudges to authenticated;
grant select on public.partners, public.offers to anon, authenticated;
revoke all on public.events, public.ai_usage from anon, authenticated;

-- RLS -----------------------------------------------------------------------
alter table public.profiles        enable row level security;
alter table public.user_stats      enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.quiz_answers    enable row level security;
alter table public.partners        enable row level security;
alter table public.offers          enable row level security;
alter table public.consents        enable row level security;
alter table public.leads           enable row level security;
alter table public.lead_events     enable row level security;
alter table public.nudges          enable row level security;
alter table public.events          enable row level security;
alter table public.ai_usage        enable row level security;

create policy profiles_select_own on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy stats_select_own on public.user_stats for select to authenticated
  using (user_id = (select auth.uid()));
create policy progress_select_own on public.lesson_progress for select to authenticated
  using (user_id = (select auth.uid()));
create policy answers_select_own on public.quiz_answers for select to authenticated
  using (user_id = (select auth.uid()));
create policy consents_select_own on public.consents for select to authenticated
  using (user_id = (select auth.uid()));
create policy leads_select_own on public.leads for select to authenticated
  using (user_id = (select auth.uid()));
create policy lead_events_select_own on public.lead_events for select to authenticated
  using (exists (select 1 from public.leads l where l.id = lead_id and l.user_id = (select auth.uid())));
create policy nudges_select_own on public.nudges for select to authenticated
  using (user_id = (select auth.uid()));
create policy partners_public_read on public.partners for select to anon, authenticated
  using (active);
create policy offers_public_read on public.offers for select to anon, authenticated
  using (active);
-- events and ai_usage: no client policies at all (server only).
```

### 6.2 `0002_engine_functions.sql` — aggregate-only, PII-free

`engine_overview(p_days)` returns everything `/engine` needs in one call. It is `security definer` with `search_path = ''`,
callable by `anon` (the console is public by design), and never returns user ids, names, phone numbers or income values.
Audience buckets of 1–4 people come back as `-1`, which the UI shows as "<5". The funnel is cumulative: a lead counts in
every stage it has reached, computed from `lead_events` and the lead's current status. Revenue uses each partner's **payout
event**: activated accounts for investing partners, `account_opened` (= card approved) for card partners.
`qualified` counts users with a server-written `path_completed` event for a path that unlocks an active offer, plus every
lead owner. `ready_for_investing` counts users whose `readiness_reached` event has `pct ≥ 80`.

Returned keys: `generated_at`, `window_days`, `learners_active`, `lessons_completed`, `avg_quiz_accuracy` (0–1),
`ready_for_investing`, `funnel {qualified, created, handed_off, kyc_started, account_opened, activated}`,
`by_partner [{partner_id, name, category, payout_event, leads, account_opened, activated, payable, cpa_inr, est_revenue_inr}]`,
`est_revenue_inr`, `audience {stage, goal, income}`, `top_lessons [{lesson_id, completions}]`,
`daily [{day (IST), learners, leads, activated}]` (one entry per day, zero-filled), and
`recent_leads [{ref_code, partner_id, status, readiness, consented, created_at}]` (max 20).
The UI merges this with the deterministic synthetic cohort when "Include synthetic cohort" is on.

```sql
-- Aggregate-only, PII-free engine metrics for /engine. Safe to expose to anon.
create or replace function public.engine_overview(p_days integer default 30)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with
  w as (
    select d as days, now() - make_interval(days => d) as since
    from (select greatest(1, least(coalesce(p_days, 30), 90))::int as d) x
  ),
  ranks(status, rnk) as (
    values ('created', 1), ('handed_off', 2), ('kyc_started', 3), ('account_opened', 4), ('activated', 5)
  ),
  win_leads as (
    select l.* from public.leads l, w where l.created_at >= w.since
  ),
  lead_rank as (
    select wl.id, wl.partner_id,
           greatest(coalesce(max(re.rnk), 0), coalesce(max(rs.rnk), 0)) as max_rank
    from win_leads wl
    left join public.lead_events e on e.lead_id = wl.id
    left join ranks re on re.status = e.to_status
    left join ranks rs on rs.status = wl.status
    group by wl.id, wl.partner_id
  ),
  qualified as (
    select count(distinct q.u)::int as n
    from (
      select ev.user_id as u
      from public.events ev, w
      where ev.name = 'path_completed'
        and ev.created_at >= w.since
        and ev.props ->> 'path_id' in (select o.path_id from public.offers o where o.active)
      union
      select wl.user_id from win_leads wl
    ) q
    where q.u is not null
  ),
  ready as (
    select count(distinct ev.user_id)::int as n
    from public.events ev, w
    where ev.name = 'readiness_reached'
      and ev.created_at >= w.since
      and (ev.props ->> 'pct') ~ '^[0-9]{1,3}$'
      and (ev.props ->> 'pct')::int >= 80
  ),
  aud as (
    select pr.stage, pr.goal, pr.income_band
    from public.profiles pr, w
    where pr.onboarded_at is not null and pr.onboarded_at >= w.since
  ),
  aud_stage as (
    select jsonb_object_agg(k, case when n between 1 and 4 then -1 else n end) as j
    from (select k, (select count(*) from aud where aud.stage = k)::int as n
          from unnest(array['student', 'first_job', 'experienced', 'self_employed']) as k) s
  ),
  aud_goal as (
    select jsonb_object_agg(k, case when n between 1 and 4 then -1 else n end) as j
    from (select k, (select count(*) from aud where aud.goal = k)::int as n
          from unnest(array['first_sip', 'emergency_fund', 'credit_score', 'payday_gap', 'salary_slip']) as k) s
  ),
  aud_income as (
    select jsonb_object_agg(k, case when n between 1 and 4 then -1 else n end) as j
    from (select k, (select count(*) from aud where aud.income_band = k)::int as n
          from unnest(array['lt_25k', '25k_50k', '50k_1l', 'gt_1l', 'undisclosed']) as k) s
  ),
  by_partner as (
    select coalesce(jsonb_agg(jsonb_build_object(
             'partner_id', pa.id,
             'name', pa.name,
             'category', pa.category,
             'payout_event', pa.payout_event,
             'leads', coalesce(x.leads, 0),
             'account_opened', coalesce(x.opened, 0),
             'activated', coalesce(x.activated, 0),
             'payable', case when pa.payout_event = 'activated' then coalesce(x.activated, 0)
                             else coalesce(x.opened, 0) end,
             'cpa_inr', pa.cpa_inr,
             'est_revenue_inr', pa.cpa_inr * case when pa.payout_event = 'activated' then coalesce(x.activated, 0)
                                                  else coalesce(x.opened, 0) end
           ) order by pa.id), '[]'::jsonb) as j
    from public.partners pa
    left join (
      select partner_id,
             count(*)::int as leads,
             (count(*) filter (where max_rank >= 4))::int as opened,
             (count(*) filter (where max_rank >= 5))::int as activated
      from lead_rank group by partner_id
    ) x on x.partner_id = pa.id
    where pa.active
  ),
  top as (
    select coalesce(jsonb_agg(jsonb_build_object('lesson_id', t.lesson_id, 'completions', t.n)
                              order by t.n desc, t.lesson_id), '[]'::jsonb) as j
    from (
      select lp.lesson_id, count(*)::int as n
      from public.lesson_progress lp, w
      where lp.completed_at >= w.since
      group by lp.lesson_id
      order by n desc, lp.lesson_id
      limit 5
    ) t
  ),
  cal as (
    select g::date as day
    from w, generate_series(
      (now() at time zone 'Asia/Kolkata')::date - (w.days - 1),
      (now() at time zone 'Asia/Kolkata')::date,
      interval '1 day') as g
  ),
  d_learn as (
    select (coalesce(lp.completed_at, lp.started_at) at time zone 'Asia/Kolkata')::date as day,
           count(distinct lp.user_id)::int as n
    from public.lesson_progress lp, w
    where coalesce(lp.completed_at, lp.started_at) >= w.since
    group by 1
  ),
  d_leads as (
    select (wl.created_at at time zone 'Asia/Kolkata')::date as day, count(*)::int as n
    from win_leads wl group by 1
  ),
  d_act as (
    select (e.created_at at time zone 'Asia/Kolkata')::date as day, count(distinct e.lead_id)::int as n
    from public.lead_events e, w
    where e.to_status = 'activated' and e.created_at >= w.since
    group by 1
  ),
  daily as (
    select coalesce(jsonb_agg(jsonb_build_object(
             'day', to_char(cal.day, 'YYYY-MM-DD'),
             'learners', coalesce(dl.n, 0),
             'leads', coalesce(dd.n, 0),
             'activated', coalesce(da.n, 0)) order by cal.day), '[]'::jsonb) as j
    from cal
    left join d_learn dl on dl.day = cal.day
    left join d_leads dd on dd.day = cal.day
    left join d_act da on da.day = cal.day
  ),
  recent as (
    select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc), '[]'::jsonb) as j
    from (
      select l.ref_code, l.partner_id, l.status,
             case when (l.qualification ->> 'readiness') ~ '^[0-9]{1,3}$'
                  then (l.qualification ->> 'readiness')::int end as readiness,
             coalesce(c.granted, false) as consented,
             l.created_at
      from public.leads l
      left join public.consents c on c.id = l.consent_id
      order by l.created_at desc
      limit 20
    ) r
  )
  select jsonb_build_object(
    'generated_at', now(),
    'window_days', (select days from w),
    'learners_active', (select count(distinct lp.user_id)::int from public.lesson_progress lp, w
                        where coalesce(lp.completed_at, lp.started_at) >= w.since),
    'lessons_completed', (select count(*)::int from public.lesson_progress lp, w where lp.completed_at >= w.since),
    'avg_quiz_accuracy', (select coalesce(round(avg(case when qa.is_correct then 1.0 else 0.0 end), 4), 0)
                          from public.quiz_answers qa, w
                          where qa.is_correct is not null and qa.created_at >= w.since),
    'ready_for_investing', (select case when n between 1 and 4 then -1 else n end from ready),
    'funnel', (select jsonb_build_object(
                 'qualified', (select n from qualified),
                 'created', count(*)::int,
                 'handed_off', (count(*) filter (where max_rank >= 2))::int,
                 'kyc_started', (count(*) filter (where max_rank >= 3))::int,
                 'account_opened', (count(*) filter (where max_rank >= 4))::int,
                 'activated', (count(*) filter (where max_rank >= 5))::int)
               from lead_rank),
    'by_partner', (select j from by_partner),
    'est_revenue_inr', (select coalesce(sum((b ->> 'est_revenue_inr')::int), 0)
                        from by_partner, jsonb_array_elements(by_partner.j) as b),
    'audience', jsonb_build_object(
                  'stage', (select j from aud_stage),
                  'goal', (select j from aud_goal),
                  'income', (select j from aud_income)),
    'top_lessons', (select j from top),
    'daily', (select j from daily),
    'recent_leads', (select j from recent)
  );
$$;

revoke all on function public.engine_overview(integer) from public;
grant execute on function public.engine_overview(integer) to anon, authenticated, service_role;

-- Deletes anonymous users idle for 30+ days (rows cascade). Service role only.
create or replace function public.cleanup_stale_anonymous_users()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  delete from auth.users u
  where u.is_anonymous is true
    and coalesce(u.last_sign_in_at, u.created_at) < now() - interval '30 days';
  get diagnostics n = row_count;
  return n;
end
$$;

revoke all on function public.cleanup_stale_anonymous_users() from public, anon, authenticated;
grant execute on function public.cleanup_stale_anonymous_users() to service_role;
```

### 6.3 `0003_seed_demo_partners.sql`

Before running it, **web-search** each partner name together with "SEBI registered broker" / "bank India". If a real company
uses a name, swap in one from the backup list in §11.2 (here and in `content/partners.ts`) and record it in `docs/DECISIONS.md`.

```sql
-- Fictional demo partners. Names are re-checked against real companies before this runs (see §6.3).
insert into public.partners (id, name, category, legal_name, reg_label, reg_number, brand_color, cpa_inr, payout_event, is_fictional, active)
values
  ('peepal-invest',   'Peepal Invest',   'investing',   'Peepal Invest Pvt. Ltd. (fictional)',   'SEBI Reg. No.',       'INZ000DEMO01', '#0F766E',  800, 'activated',     true, true),
  ('nilgiri-markets', 'Nilgiri Markets', 'investing',   'Nilgiri Markets Pvt. Ltd. (fictional)', 'SEBI Reg. No.',       'INZ000DEMO02', '#1D4ED8',  800, 'activated',     true, true),
  ('kesar-bank',      'Kesar Bank',      'credit_card', 'Kesar Bank Ltd. (fictional)',           'RBI-regulated bank',  'DEMO-BANK-01', '#C2410C', 1100, 'card_approved', true, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, legal_name = excluded.legal_name,
  reg_label = excluded.reg_label, reg_number = excluded.reg_number, brand_color = excluded.brand_color,
  cpa_inr = excluded.cpa_inr, payout_event = excluded.payout_event,
  is_fictional = excluded.is_fictional, active = excluded.active;

insert into public.offers (id, partner_id, product, path_id, active, sort)
values
  ('peepal-first-sip',  'peepal-invest',   'investing',   'sip-path',    true, 1),
  ('nilgiri-first-sip', 'nilgiri-markets', 'investing',   'sip-path',    true, 2),
  ('kesar-firstcard',   'kesar-bank',      'credit_card', 'credit-path', true, 3)
on conflict (id) do update set
  partner_id = excluded.partner_id, product = excluded.product, path_id = excluded.path_id,
  active = excluded.active, sort = excluded.sort;
```

After migrating:
1. Generate types: `npx supabase gen types typescript --project-id <ref> --schema public > src/lib/supabase/database.types.ts`.
2. Run the Supabase **security and performance advisors** (Supabase MCP `get_advisors` for both types if that connector is
   available, otherwise ask Arsh to open Dashboard → Advisors and paste anything listed). Fix every ERROR and every WARN that
   concerns these migrations.

---

## PART 7 — DESIGN SYSTEM ("Finanz, futurised")

### 7.1 Tokens (`globals.css`, Tailwind v4 `@theme`)

```css
@import "tailwindcss";
@import "tw-animate-css";

@theme {
  --color-lime-500: #88E649;   /* primary */
  --color-lime-300: #BFF29C;
  --color-lime-100: #EAF9DD;
  --color-lime-50:  #F4FCEE;
  --color-forest-900: #0B2106; /* darkest bg */
  --color-forest-800: #0E2A07;
  --color-forest-700: #17380E; /* brand text / dark surfaces */
  --color-forest-600: #1E4A12;
  --color-forest-500: #1E7A12; /* hero gradient end */
  --color-grass-600:  #0A8A00; /* big green cards */
  --color-ink-900: #10200B;
  --color-ink-500: #4B5B45;
  --color-ink-300: #9AA894;
  --color-surface: #FFFFFF;
  --color-surface-2: #F6F8F4;
  --color-danger: #E5484D;
  --color-warn:   #F5A524;
  --color-saffron: #FF9933;    /* India accent, used sparingly (festive moments, flag-neutral) */

  --font-display: var(--font-passion-one), system-ui, sans-serif;
  --font-sans: var(--font-inter), system-ui, sans-serif;

  --radius-pill: 9999px;
  --radius-card: 20px;         /* finanzapp.io base radius (verified) */
  --radius-sheet: 28px;

  --shadow-lime-glow: 0 2px 90px rgba(136, 230, 73, .50);
  --shadow-button-secondary: inset 0 1px 0 rgba(255,255,255,.8), 0 3px 12px rgba(0,0,0,.18);
  --shadow-card: 0 1px 0 rgba(255,255,255,.8) inset, 0 6px 24px rgba(16,32,11,.10);
  --ease-spring: cubic-bezier(.2, .9, .25, 1.15);
}
```

Set `theme-color` to `#17380e`, matching their site metadata. Use dark (forest) surfaces for hero, onboarding, results, AI chat and engine.
Use light (white) surfaces for lessons, offers and profile, exactly as Finanz does.

### 7.2 Typography

- Display: Passion One, ALL CAPS, `leading-[0.95]`, `tracking-[0.005em]`. H1 40/44 on mobile, H2 28/32, H3 22/26.
- Body: Inter 16/24. Small: 14/20. Micro labels: 12/16, uppercase, `tracking-wider`, semi-bold.
- Numbers: `font-variant-numeric: tabular-nums` for all money and counters.
- Highlight style from their site: a word inside a heading gets a lime-100 background block, e.g. "YOUR FUTURE STARTS WITH A <mark>CHOICE</mark>".

### 7.3 Core components (build these first, themed)

- `LimeButton` (primary pill, full-width variant, loading state, press scale 0.97, lime glow on dark), `GhostButton`, `OutlineOption` (quiz option: idle, selected, correct, wrong, with icon slot).
- `StatPill` (hearts 💚 and kiwis 🥝 with custom SVG icons; animated count with `NumberTicker`; accessible labels "5 hearts left", "180 kiwis").
- `SectionTag` (pale-lime pill, uppercase green text).
- `StoryBubble` (circular icon with lime ring and "unseen" gradient ring).
- `JourneyCard` (dark-green card with spotlight illustration and lime CTA).
- `Sheet` (bottom sheet with drag handle and spring snap, focus-trapped). `Toast` (sonner, brand styled).
- `ProgressBar` (segmented per card, spring fill). `Confetti` (lime/white/saffron palette).
- `DisclosureBox` (grey-green box, info icon, expandable "Why am I seeing this?").
- `DemoBadge` ("DEMO PARTNER", "SPONSORED" chips).
- `AuroraBackground` for dark screens: 2–3 blurred radial blobs (lime 20%, grass 25%) drifting slowly with CSS keyframes (40–60s), plus a 3% noise overlay (SVG turbulence data URI). Static if reduced motion.
- `Glass` card for dark screens: `bg-white/6 backdrop-blur-xl border border-white/10 rounded-[20px]`.

### 7.4 Illustrations (original inline SVG, brand palette only)

Create React SVG components, each ≤ 4 KB, with `aria-hidden` and the palette `#88E649 / #BFF29C / #EAF9DD / #17380E / #FFFFFF`:
`Target` (results), `Rocket` (plan ready), `Seedling` (SIP growth), `Shield` (scam shield), `CardFront` (credit card),
`CalendarDrop` (SIP day), `RupeeCoin`, `Piggy` (emergency fund), `Spotlight` (journey card), `Handshake` (partner),
`Checklist`, `KiwiSlice` (the currency icon), `HeartLeaf` (a heart icon in leaf style), `Sparkle` (AI avatar). Keep the style flat,
with thick rounded strokes and the same visual weight as Finanz's target and rocket.

### 7.5 Motion spec (`motion/react`)

| Element | Animation |
|---|---|
| Route change (app) | slide 24px + fade, 220 ms, spring `{ stiffness: 380, damping: 32 }` |
| Bottom sheet | spring from y:100% `{ stiffness: 420, damping: 38 }`; drag-to-dismiss with velocity threshold |
| Button press | scale 0.97 on pointerdown; 120 ms back |
| Correct answer | option fills lime-100, check draws (pathLength 0→1, 300 ms), +kiwi "fly" to the top pill (shared layout) |
| Wrong answer | horizontal shake 6px ×3 (240 ms), heart pill pulses red, heart icon "cracks" |
| Progress bar | width spring; segment completion tick |
| Kiwi/xp counters | `NumberTicker` (roll up over 600 ms) |
| Lesson complete | Target illustration: arrow flies in (400 ms), rings scale in staggered; confetti burst |
| Plan reveal | 3 path steps stagger in (80 ms each), rocket lifts off |
| Home load | cards stagger 60 ms; story bubbles pop scale 0.8→1 |
| Partner redirect | full-screen "Taking you to Peepal Invest…" with a progress shimmer, 900 ms, then navigate |
| Engine live pulse | 1.5 s breathing lime dot when new data arrives |

Respect `prefers-reduced-motion`: replace movement with ≤150 ms opacity fades and turn off the aurora drift and confetti.
Haptics: `navigator.vibrate?.(8)` on correct answers and success, guarded and off when reduced motion is set.

### 7.6 Presenter mode (≥ 1024 px wide)

- **Layout:** the background is a deep forest aurora. The centre-left has a **device frame** (390×844 inner, 52px radius, 12px bezel, dynamic-island pill, subtle reflection) rendering the app routes. On the right sits a 360px **glass panel**.
- **Panel content:**
  - Finanz logo, then "INDIA · CASE PROTOTYPE", then a one-line pitch: "From first salary to first SIP — in 7 screens."
  - **Journey steps 1–7**, clickable. Each shows a status dot (done/current/upcoming) based on the current route and state. Clicking a step calls `demo.seedTo(step)`, which fabricates the minimum prerequisite state (onboarding answers, completed path, checklist, lead) and then navigates there. This way, any step can be opened directly.
  - A "Designer notes" switch. When on, a lime-ringed ⓘ marker appears on key elements inside the device, and the matching notes show in the panel (§12).
  - "Open Engine console ↗" (new tab), "About the strategy ↗", a QR code to open the current URL on a phone, "Reset demo" (with confirmation), and the data mode indicator (Cloud ✓ / Local).
- On phones the app runs full-screen. The presenter panel is reachable from Profile → "About this prototype".
- Keyboard: `N` toggles notes, `R` resets (with confirm), `1`–`7` jump to steps, `E` opens the engine.
- `?capture=1` hides the side panel and the notes markers and centres the device frame on a plain forest background. The deck-kit export (Phase 9) uses it.

### 7.7 Accessibility

WCAG 2.2 AA. Make sure that:
- Contrast passes (`#17380E` on `#88E649` passes; check every combo with a script).
- Tap targets are at least 44×44.
- Focus-visible rings are 2px lime plus a 2px offset.
- Correct/wrong feedback is announced through a polite live region.
- Every icon-only button has an `aria-label`.
- Sheets trap focus and close with Esc.
- Inputs have labels.
- Lesson cards are navigable by keyboard (Enter = Continue).

---

## PART 8 — SCREENS AND FLOWS (exact behaviour and copy)

> Copy below is final unless it breaks a rule in Part 2. `{name}` falls back to "friend". Keep every screen simple:
> one primary action, at most one secondary.

### 8.1 STEP 1 — Onboarding (`/start`)

**W0 Welcome (dark aurora):**
- Logo top-left.
- H1 "KNOW YOUR MONEY, CHOOSE YOUR LIFE" (Finanz tagline).
- Sub: "5-minute lessons for your first salary. Made for India."
- Social proof row: "500,000+ new investors trained by Finanz". This is the figure on finanzapp.io; don't add a location or change the number.
- Checkbox (unticked by default): "I'm 18 or older" with a link to "Why?" (sheet: "Finanz India is for adults. It keeps you and your data safe under India's privacy law.").
- Primary button "LET'S GO" is disabled until the box is ticked.
- Footer micro: "Education only · No investment advice · Free forever".

**Q1–Q3 (light screens):**
- Top: back arrow, a 3-segment progress bar, and "1 of 3".
- One question per screen. Answers are large cards (emoji + title + one-line sublabel). **Tapping a card selects it and auto-advances after 250 ms**, with no extra Continue tap.

- **Q1 "WHICH ONE IS YOU?"**
  - 🎓 Final-year student — "Placement season, first offer"
  - 💼 First job — "Under 2 years of salary"
  - 🚀 Working 2+ years — "Salary's in, savings aren't"
  - 🧑‍💻 Freelancer or self-employed — "Income comes in waves"
- **Q2 "WHAT'S YOUR FIRST MONEY GOAL?"**
  - 🌱 Start my first SIP — "Turn salary into a habit"
  - 🛟 Build an emergency fund — "Sleep better at month-end"
  - 💳 Build my credit score — "For loans that come later"
  - 📅 Stop running out before payday — "Where does it all go?"
  - 🧾 Understand my salary slip — "CTC vs in-hand, finally"
- **Q3 "MONTHLY TAKE-HOME?"** (sublabel under the title: "Only used to personalise your lessons. Partners never see your answer.")
  - Under ₹25k, ₹25k–50k, ₹50k–1 lakh, ₹1 lakh+, Prefer not to say

**Plan reveal (dark):**
- The rocket illustration lifts off.
- "YOUR PLAN IS READY, {name}!" with an optional name field ("What should we call you?") styled as a ghost input, skippable.
- A personalised 3-step path preview, for example: 1 "Salary day, sorted" · 2 "SIP: the habit, not the hype" · 3 "Your first SIP checklist".
- "+20 🥝 welcome kiwis" flies to the pill.
- Primary button "START LESSON 1 · 4 MIN". A tertiary link "Look around first" goes to `/home`.

**Personalisation rules** (`content/personalization.ts`, unit-tested):
- `goal` sets the first path: `first_sip` → `sip-path`; `emergency_fund` → `safety-path`; `credit_score` → `credit-path`; `payday_gap` → `salary-path`; `salary_slip` → `salary-path`.
- `stage = student` never sees credit-card offers. Show "credit-path" lessons but end with "Come back after your first payslip" instead of an offer.
- `income_band in (lt_25k, undisclosed)` → no card offer CTA. Show the lesson about secured cards instead, with no partner.
- Home "Next up" always shows the next uncompleted lesson in the active path. A second path unlocks after the first is completed.

### 8.2 STEP 2 — Home (`/home`)

**Top:** a greeting ("Morning, {name} ☀️" by IST hour), plus pills `💚 5` and `🥝 120`, plus an avatar. A streak flame chip appears if streak ≥ 1.

**Story bubbles row** (horizontal scroll): "Myth of the day", "Scam shield", "Market, explained" (content lagged ≥3 months, labelled), "Salary day". Each opens a 3–5 card mini-story full-screen, with tap-to-advance and a progress bar like Instagram stories, built with the lesson card renderer.

**Hero `JourneyCard`** (dark green + spotlight): "YOUR PERSONAL JOURNEY", the path name, a progress ring "2 of 5", and the lime CTA "CONTINUE · 4 MIN".

**Smart cards** (show at most 3, ordered by relevance):
- **Salary day countdown:** "Payday in 6 days. Plan it in 60 seconds →" (asks for payday 1–31 on first tap, then opens the Salary-day splitter).
- **First-SIP readiness meter:** a 0–100% ring. Readiness is calculated as 50% × the share of SIP-path lessons completed, 30% × checklist items confirmed, and 20% × quiz accuracy. At ≥ 80% it shows a CTA: "You're ready. See how to start →" leading to the offer.
- **Resume KYC:** if a lead is in `handed_off` or `kyc_started`: "Finish opening your account · step 2 of 5".
- **Myth vs fact** mini card (flip on tap): "Myth: You need lakhs to start investing. Fact: some fund houses allow first-time investors to start a SIP with ₹250 — conditions apply."

**Bottom nav** (blurred glass, 5 items): Home · Learn · Tools · Ask · Profile. The active item has a lime pill indicator that uses a shared layout animation.

### 8.3 STEP 3 — Lesson player (`/lesson/[lessonId]`)

**Chrome:**
- X at top-left (confirm sheet: "Leave the lesson? Your progress in this lesson will be lost." with Stay / Leave).
- A segmented progress bar.
- The hearts pill at top-right.
- The bottom area holds the primary button. Its label depends on card state: "CONTINUE", "CHECK", "GOT IT".

**Card types** (each its own component, all defined in `content/schema.ts`):
- `intro`: emoji title plus a pale-lime speech panel plus an illustration.
- `concept`: title, ≤ 60 words, optional illustration, optional "Learn more" glossary chip.
- `slider`: an interactive calculator, configured by props (§9.4).
- `quiz`: single choice, 3–4 options, exactly one correct. Each option has its own feedback text. Wrong answers cost 1 heart, and the right answer is always revealed after a wrong one.
- `poll`: a survey with no correct answer. Afterwards it shows "What others picked", using a synthetic distribution in the content file labelled "Demo data".
- `mythfact`: a two-sided card, tap or swipe to flip.
- `checklist`: self-declared items, each toggleable. The result is stored and feeds into readiness.
- `summary`: 3 takeaways plus "Next up".

**Hearts:** start at 5. A wrong quiz answer costs −1. They refill +1 every 30 minutes (server-computed from `hearts_refill_at`). At 0, a sheet says "Out of hearts 💚". The options are "Practice to refill" (a 3-question review from completed lessons gives +1 heart per correct answer, up to 5) or "Wait {mm}:{ss}". **No paid unlimited hearts in India.**

**Kiwis:** +5 per correct first-try answer, +10 for lesson completion, +5 perfect bonus, +20 welcome, +50 when a partner account is opened through Finanz, and +25 for a 7-day streak. Kiwis are cosmetic only: avatar frames, themes and streak freezes. **They never buy anything financial.** The kiwi shop sits inside Profile.

**Streak:** +1 per IST day with at least one completed lesson or story. A freeze is consumed automatically if a day is missed. Show a gentle reminder, never a guilt-trip.

**Results screen (dark):**
- The Target illustration animates in.
- "YOUR RESULTS" in lime display type.
- Pills: `🎯 {accuracy}% Correct answers` and `🥝 {earned} Kiwi earned`.
- A streak chip.
- Primary "CONTINUE". If the user just completed the qualifying path and is eligible, the primary button instead reads "YOU'RE READY — SEE HOW TO START", leading to the offer.

### 8.4 STEP 4 — Partner offer (`/offer/[offerId]`)

**Investing offer example** (`peepal-first-sip`):
- SectionTag "YOU FINISHED THE SIP PATH".
- H1 "READY FOR YOUR FIRST SIP?"
- Sub: "Here's one way to start — only if you want to. Finanz teaches; partners do the investing."
- **Partner card:** monogram logo in the partner's brand colour; "Peepal Invest"; chips `DEMO PARTNER` and `SPONSORED`; "SEBI Reg. No. INZ000DEMO01 (fictional)".
- Three factual feature rows with icons:
  - "₹0 account opening"
  - "Start a SIP with UPI AutoPay"
  - "Mutual funds and stocks in one app"
- **"What you'll need · 5–10 min":** the user's own checklist results from `sip-first-checklist`, with ticks: PAN ✓, Aadhaar-linked mobile ✓, bank account ✓, nominee decided ✓. Add one neutral line: "The partner will also ask for a quick selfie." Missing items show a gentle "You'll need this first" with a mini explainer.
- **"Why we show this":** "You completed 5 lessons and scored {x}% on the SIP quizzes. Finanz shows partners only when you've learned the basics."
- **DisclosureBox** (always visible, not hidden):
  - "Sponsored. Finanz may receive a fee from Peepal Invest if you open and fund an account. It doesn't change what we teach. This is not investment advice."
  - "Investments in securities market are subject to market risks. Read all related documents carefully before investing."
  - "Peepal Invest is a fictional company for this prototype."
- **Actions:**
  - Primary "OPEN FREE ACCOUNT".
  - Secondary "Not now · remind me on payday". Equal visual weight, outline style. It creates a `payday` nudge and offers a calendar file.
  - Tertiary text link "Compare options". A sheet lists 2 demo investing partners in **randomised order** with the same 3 neutral fields each. No ranking and no "best" badge.

**Credit card offer** (`kesar-firstcard`): it has the same structure, plus the eligibility gates from §8.1. The disclosure adds: "Approval depends on Kesar Bank's checks. Pay your full bill every month — paying only the minimum due means interest." It also links the "credit-path" lesson.

### 8.5 STEP 5 — Consent handoff (`/handoff/[offerId]`, a bottom sheet on desktop and mobile)

- Title: "Share details with Peepal Invest?"
- **Will be shared:** toggles for Name (on), Mobile number (on, plus an input "Mobile for KYC (demo — we store only the last 2 digits)" validated as 10 digits starting 6–9), Email (off).
- **Never shared** (lock icons): "Your income band", "Quiz answers", "Learning history".
- **Purpose:** "So you don't have to retype them. Peepal Invest uses them only to open your account."
- **Record:** "We keep a record of this consent. Withdraw anytime in Profile → Privacy."
- Notice version chip `in-2026-12-v1`.
- **Buttons:**
  - Primary "AGREE & CONTINUE". It POSTs to `/api/consents` (purpose `partner_share`, fields) and then to `/api/leads`, which creates a lead with a `ref_code`, status `created`, and moves it to `handed_off`.
  - Secondary "Continue without sharing". This still creates a lead with an empty `shared_fields` and a consent record with `granted=false`.
- **Transition:** a full-screen interstitial "Taking you to Peepal Invest — a separate company (demo). Finanz never sees your PAN or Aadhaar." Then navigate to `/partner/peepal-invest/{ref}`.

### 8.6 STEP 6 — Partner KYC simulator (`/partner/[partnerId]/[ref]`)

- **Different brand** so it reads as "leaving Finanz": partner colour (e.g. Peepal = teal `#0F766E` with off-white), a different font weight, and a fake browser bar "🔒 peepal-invest.demo/kyc" with a "← Back to Finanz" chip.
- **Steps:**
  1. **PAN**: input with format validation `^[A-Z]{5}[0-9]{4}[A-Z]$`, prefilled demo value `ABCDE1234F`, and a "Use demo PAN" button.
  2. **Aadhaar e-KYC via DigiLocker (simulated)**: a "Continue with DigiLocker" button, then an OTP sheet with the demo OTP `123456` shown as a hint.
  3. **Bank account**: IFSC and account inputs prefilled with demo values, then "Verify with ₹1 (simulated penny drop)" ending in a success tick.
  4. **Selfie / IPV**: **no camera**. A "Use demo selfie" placeholder avatar plays a scanning animation.
  5. **eSign**: a "Sign with Aadhaar OTP (simulated)" step.
- After step 1, POST `/api/simulator/partner-event {ref, event:'kyc_started'}`. After step 5, POST `account_opened`.
- Optional step 6, "Start your first SIP (demo)": pick an amount (₹250 / ₹500 / ₹1,000 / ₹2,000), a date (1–28) and "Set up UPI AutoPay (simulated)". It sends `activated`. Do **not** show any fund names. Use "Index fund (demo)" as a neutral placeholder category only.
- A floating Finanz helper chip at the bottom: "Stuck? Finanz can remind you to finish" (toggle, which creates a `kyc_resume` nudge).
- The X or back control returns to Finanz with the status preserved. Home shows the Resume card.

**How the simulator calls the backend** (this demonstrates the real integration):
`/api/simulator/partner-event` (server) validates the ref, builds the **partner's webhook payload**
`{ ref_code, event, occurred_at, partner_id }`, signs the raw body with `PARTNER_WEBHOOK_SECRET`
(`x-finanz-signature: sha256=<hex>`, `x-finanz-timestamp`), and calls the same handler logic as `/api/partner/postback`.
The postback verifies the HMAC (`crypto.timingSafeEqual`), rejects timestamps more than 5 minutes old, applies the transition through
`lead-machine.ts` (idempotent: duplicate or backward events are a no-op with 200), writes `lead_events`, and awards kiwis
on `account_opened` (+50, at most once per user per partner).

### 8.7 STEP 7 — Back in Finanz (`/done/[ref]`)

- Dark aurora plus confetti.
- H1 "ACCOUNT OPENED 🎉" (or "FIRST SIP SET UP 🎉" if activated). Sub: "Shabaash, {name}! The hard part was starting."
- Pills: `🥝 +50`, plus the badge "FIRST STEP INVESTOR" (the SVG badge flips in).
- **Status timeline** for the lead (created → handed off → KYC started → account opened → activated), with times in IST and a "via partner postback" label. This shows the backend working.
- **Next steps:**
  - "Add SIP day to your calendar": downloads a `.ics` file with a monthly RRULE on the chosen date.
  - "WhatsApp reminder on SIP day (demo)": a toggle that records consent `nudges` and creates a `whatsapp_sim` nudge, plus a toast "In the real app, this would be a WhatsApp message."
  - **Next lesson unlocked:** "When markets dip: your SIP survival guide".
- Primary "BACK TO HOME".

### 8.8 Learn (`/learn`)

A vertical **path map**: winding nodes connected by a dotted line, styled like a game map.
- Completed nodes are lime with a check, the current node pulses, and locked nodes are grey.
- Paths are grouped with SectionTags.
- Tapping a node opens a preview sheet (title, minutes, what you'll learn, kiwis) with "START".

### 8.9 Tools (`/tools`)

All tools are educational, illustrative and pure functions, and every one is unit-tested.
1. **SIP calculator**: the same engine as the lesson slider, with a chart (area, invested vs illustrative value) and an "Add SIP day to calendar" link.
2. **Salary-day splitter**:
   - A take-home input.
   - Presets: "50/30/20" and an "India starter" split: Needs 50 · Family support 10 · Invest 20 · Wants 20.
   - Draggable segments that always sum to 100%.
   - An en-IN amounts per bucket.
   - "Save as my plan".
3. **Emergency fund target**: monthly expenses × 3–6 months, a target in en-IN, and a "months covered" ring based on current savings input.
4. **Credit readiness check**: 5 questions, then a result with tips. It doesn't use a credit score; it explains habits.

### 8.10 Ask Finanz AI (`/ask`)

- **UI:** a dark green chat matching Finanz AI, with white bubbles, the sparkle avatar and user bubbles in `#1E4A12`.
- **Suggestion chips:** "What's a SIP?", "Direct vs regular plan?", "CTC vs in-hand?", "How do credit scores work?", "Is this tip group legit?"
- **Answer engine** (server `/api/ask`):
  1. **Retrieve.** Search MiniSearch over the glossary and lesson cards, keep the top 4 snippets, and return them with their lesson links.
  2. **Generate (optional).** If `GEMINI_API_KEY` is set, call the Gemini REST `generateContent` endpoint with the model from `GEMINI_MODEL`. At build or setup time, list the available models via `GET https://generativelanguage.googleapis.com/v1beta/models` and choose a current **free-tier Flash** model. Use temperature 0.3 and a 350-token cap, with this system instruction:
     > "You are Finanz AI for India. You explain personal-finance concepts simply for 21–27 year olds in India. Use only the provided snippets and general definitions. Never recommend specific securities, funds, schemes, stocks, brokers or credit cards. Never predict returns or prices. Never give tax-filing or legal advice — suggest a SEBI-registered investment adviser or a CA instead. Use ₹ and Indian formatting. Max 120 words. End with one follow-up question."
  3. **Post-filter.** Run `compliance.ts` to block outputs containing guarantees, specific fund or company names, "buy/sell" imperatives or numeric return predictions. If blocked, fall back to the retrieval answer.
  4. **Always** append the micro-disclaimer "Education only — not investment advice."
  5. **Rate limit.** 20 questions per user per IST day (`ai_usage`). Fail closed to retrieval-only, with no error shown to the user.
- With no key, the answer is a nicely formatted retrieval answer ("From your lessons:") with links. It must still feel good.
- A movable floating "Ask" button inside lessons, like Finanz's movable AI button, prefilled with the current card's topic.

### 8.11 Profile (`/profile`) and Privacy (`/profile/privacy`)

**Profile:**
- Avatar with a kiwi-shop frame, name (editable), stage, goal and income (editable).
- Stats: streak, best streak, kiwis, lessons done, badges grid.
- Kiwi shop (cosmetic): frames, an app accent theme ("Classic lime", "Diwali saffron", "Monsoon teal"), and a streak freeze for 100🥝.
- Links: "About this prototype", "Privacy & data", "Terms (demo)", "Reset demo".

**Privacy centre (DPDP-style):**
- Consents list (purpose, partner, fields, date, status) with **Withdraw** (appends a `granted=false` record).
- "Download my data" (JSON from `/api/me/export`).
- "Delete everything" (a confirm sheet → `/api/me/delete` → `auth.admin.deleteUser`; cascade wipes rows) → back to `/start`.
- Notice version and a demo grievance contact placeholder: "grievance@finanz-india.demo (prototype)".

### 8.12 Finanz Engine · India console (`/engine`, public, dark, desktop-first, responsive)

- **Header:** "FINANZ ENGINE · INDIA", a "Customer Intelligence (demo)" tag, a data-mode badge, and a toggle "Include synthetic cohort (n=2,000)", **on by default**, labelled "Synthetic data for illustration".
- **Live row:** a lime breathing dot "Live · updates every 5 s". Poll `/api/engine/overview` every 5 seconds while the tab is visible.
- **KPI tiles:** Active learners (30d) · Lessons completed · Quiz accuracy · Qualified leads · Accounts opened · Activated · **Est. partner revenue** (₹, from `est_revenue_inr`: payable events × CPA, where the payable event is an activated account for investing partners and an approved card (`account_opened`) for card partners. Also shown in € at a configurable FX, default ₹101/€ — an assumption, as the ECB reference was ~₹100.95 on 2 Dec 2026).
- **Funnel chart:** Learners → Qualified → Consented handoffs → KYC started → Accounts opened → Activated, with step conversion %.
- **Audience:** stacked bars for stage, goal and income band; top lessons; a "Ready for investing" segment (readiness ≥ 80%) count. This is the Finanz Engine promise of "see when your client is ready for your products".
- **Leads table** (live + synthetic, marked): ref code, partner, product, status pill, readiness, consent ✓/✗, created (IST). **No names, no phone numbers, no user IDs.**
- **Assumptions drawer:** CPA per partner (editable locally, defaults from DB). Notes: "Investing CPA ₹800 assumed — public broker affiliate payouts seen around ₹760 per lead, account-opening incentives up to ₹1,200"; "Card CPA ₹1,100 assumed — public affiliate payouts seen ~₹440–₹2,000 per approved card". Also: "In production Finanz would onboard as an exchange-approved Authorised Person or use a compliant partner structure for broker referrals (NSE clarification, Aug 2024)."
- `lib/synthetic.ts`: a seeded PRNG (mulberry32, fixed seed) generates 2,000 learners over the last 30 days with realistic distributions: stage 30/45/18/7%; funnel rates: qualified 22% of learners, handoff 45% of qualified, KYC started 80%, opened 60%, activated 55%. It must be deterministic and unit-tested.

### 8.13 About (`/about`) — the strategy in one scroll

The sections are the problem (sourced facts), the segment, why this journey, how Finanz earns (lead-gen economics with assumptions labelled), compliance by design, what's simulated vs real in this prototype, and credits. End with "Built as a case-study prototype by Arsh for Finanz. Not an official Finanz product."

### 8.14 Global

- 404 and error pages are on-brand ("This page took a wrong SIP. Let's head home.").
- Loading skeletons in brand style. Offline banner. Toasts for sync errors (quiet, auto-retry with backoff).
- `opengraph-image.tsx`: a dark aurora, "FINANZ INDIA", "From first salary to first SIP", and a phone silhouette.
- PWA `manifest.ts`: name "Finanz India (demo)", short_name "Finanz", theme `#17380e`, background `#0b2106`, icons 192/512/maskable (generate PNGs from the logo with `sharp` in a script), display `standalone`, start_url `/home`. No service worker is required. If you add one, use a minimal network-first SW and test that it doesn't break auth.
- Security headers in `proxy.ts` (or `next.config.ts` headers): `X-Content-Type-Options`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera=(), microphone=(), geolocation=()), `X-Frame-Options: SAMEORIGIN` and a sensible CSP that allows Supabase and the Gemini endpoint (server-side only).

---

## PART 9 — CONTENT (write all of this; it is the product)

### 9.1 Copy rules

- Lessons take 3–5 minutes and use 6–9 cards. Concept cards have ≤ 60 words. Use one idea per card and second-person, present tense.
- Write Indian English. Format every amount in en-IN. Say "lakh" and "crore" for big figures.
- **Never:** name a real fund, scheme, AMC, broker, bank or card; say "guaranteed", "risk-free" or "best"; predict returns; say "you should buy/sell"; use live prices; shame users.
- Illustrative numbers are always labelled ("illustration — not a prediction").
- Every stat cites a Facts Register ID. The card shows a tiny source line, e.g. "Source: SEBI study, FY26".

### 9.2 Paths and lessons (IDs are stable — use them as-is)

**Path `salary-path` — "SALARY DAY, SORTED"** (3 lessons)
1. `salary-ctc-vs-inhand` — "CTC ≠ in-hand". The cards cover: what CTC includes; employer and employee PF (general rule: employee PF is usually 12% of basic + DA — mark it as general knowledge and say "check your payslip"); TDS and professional tax exist (no slabs, no amounts — "rules change each budget; check the current year"); a slider showing an illustrative CTC → in-hand range; a quiz "Your offer says ₹6 lakh CTC. Your monthly in-hand will be…" (correct: "Less than ₹50,000, because some of CTC isn't paid monthly").
2. `salary-day-split` — "Split it on day one". It covers the India starter split (Needs/Family/Invest/Wants), an interactive splitter card, a poll "What eats your salary first?", and a myth/fact "Invest what's left" vs "Invest first, spend what's left".
3. `salary-lifestyle-creep` — "The EMI trap". It covers a phone on EMI vs saving for 4 months (illustrative), "no-cost EMI" explained neutrally, and a quiz.

**Path `safety-path` — "YOUR SAFETY NET"** (2 lessons)
1. `safety-emergency-fund` — 3–6 months of expenses, why first, a slider calculator, and a quiz.
2. `safety-where-to-park` — savings account vs FD vs a liquid fund **as categories** (no names, no rates), access vs return trade-off, a quiz.

**Path `sip-path` — "FIRST SALARY → FIRST SIP"** (5 lessons, the flagship, required for the investing offer)
1. `sip-what-is-investing` — inflation explained with chai prices (illustrative), saving vs investing, risk vs time, and a poll.
2. `sip-habit-not-hype` — **the showcase lesson. Build it first, exactly as in §9.3.**
3. `sip-direct-vs-regular` — expense ratio explained, a slider comparing a 1% vs 0.3% yearly cost over 20 years (illustrative), and a quiz.
4. `sip-fno-is-not-a-shortcut` — F&O explained in one card, then the SEBI facts (F-01, F-02), "Why finfluencer tips are a red flag" (F-09), and a quiz.
5. `sip-first-checklist` — the KYC checklist: PAN, Aadhaar-linked mobile, bank account, nominee, UPI AutoPay mandate, plus the ₹250 Chhoti SIP explainer (F-06). It ends with a `checklist` card and a summary leading to the offer CTA.

**Path `credit-path` — "CREDIT SCORE FROM DAY ONE"** (3 lessons, required for the card offer)
1. `credit-score-basics` — what a credit score is (300–900 range, general knowledge) and what moves it (pay on time, low usage); a quiz.
2. `credit-full-vs-minimum` — the minimum-due trap with an illustrative interest slider, and a quiz.
3. `credit-first-card` — lifetime-free vs annual fee, secured cards against an FD for thin files, a checklist, and a summary leading to the card offer (eligible users only).

**Path `shield-path` — "SCAM SHIELD"** (2 lessons, unlocks from day 1, linked from stories)
1. `shield-tip-groups` — the "guaranteed returns" WhatsApp/Telegram group pattern; how to check if someone is SEBI-registered (concept); a quiz.
2. `shield-upi-kyc-frauds` — fake KYC-update links (ties to the RBI Financial Literacy Week 2026 theme "KYC – Your First Step to Safe Banking", F-10); "Never share OTP or UPI PIN"; a quiz.

**Bonus lesson unlocked on `/done`:** `sip-when-markets-dip` — "Your SIP survival guide" (4 cards plus a quiz).

**Stories** (5 cards each): `story-myth-of-the-day`, `story-scam-shield`, `story-market-explained` ("What moved markets — 3 months ago" with neutral, lagged index facts. If you lack verified data, use concept-only content like "What is an index?". No live data), `story-salary-day`.

### 9.3 Showcase lesson `sip-habit-not-hype` — exact card list

1. **intro** — "👋 READY, {name}?" Panel: "Most people don't fail at investing because they pick the wrong fund. They fail because they stop. Let's make sure you don't."
2. **concept** — "WHAT'S A SIP?" "A Systematic Investment Plan puts a fixed amount into a mutual fund every month — automatically, with UPI AutoPay or a bank mandate. Same day, same amount, no drama." Illustration: CalendarDrop.
3. **slider** — "SEE THE HABIT GROW". Controls: monthly amount ₹250–₹20,000 (step ₹250, default ₹2,000); years 1–20 (default 10); "assumed growth per year" chips 4% / 8% / 12% (default 8%). Output: animated stacked bars "You put in ₹X" vs "Illustrative value ₹Y", with words ("₹3.7 lakh"). Footnote: "Illustration using an assumed constant yearly growth. Real returns vary and can be negative. Not a prediction."
4. **quiz** — "MONTH 3. MARKETS FALL 15%. YOU…"
   - A) "Stop the SIP until things calm down" ✗ — "Stopping locks in the fall and you miss buying when prices are lower."
   - B) "Keep it going" ✓ — "Your same ₹2,000 now buys more units because prices are lower. That's rupee-cost averaging."
   - C) "Move to F&O to win it back fast" ✗ — "SEBI found 87.7% of individual F&O traders lost money in FY26." (F-01)
5. **mythfact** — Myth: "You need lakhs to start." Fact: "Some fund houses let first-time investors start a SIP with ₹250 a month — conditions apply." (F-06)
6. **concept** — "THE REAL ENEMY: STOPPING". "In March and April 2026, more SIPs in India were stopped or ended than started (AMFI data)." (F-05) "The habit is the skill."
7. **quiz** — "IN YEAR 1, WHAT MATTERS MOST?"
   - A) "Finding the top-performing fund" ✗ — "Past top performers often don't repeat. The habit matters more."
   - B) "Not stopping" ✓
   - C) "Timing the market" ✗ — "Nobody times it reliably."
8. **summary** — "1. A SIP is a habit, not a hype. 2. Dips are when the habit works. 3. ₹250 is a real start." Next up: "Direct vs regular plans".

### 9.4 SIP maths (`lib/sip.ts`)

- The monthly rate is `r = (1 + annual)^(1/12) − 1`. The number of months is `n = years × 12`. Contributions are made at the **start** of each month.
- `FV = P × [((1 + r)^n − 1) / r] × (1 + r)`. When `annual = 0`, `FV = P × n`.
- Round to whole rupees only at display time.
- Unit tests: P=2000, 10y, 8% gives FV ≈ ₹3.6–3.7 lakh. Compute the exact expected value in the test with the same formula from first principles and also assert the range. Edge cases: 0%, 1 month, max values. Money words: 370000 → "₹3.7 lakh", 12500000 → "₹1.25 crore".

### 9.5 Glossary (≥ 30 entries)

Include: SIP, mutual fund, NAV, expense ratio, direct plan, regular plan, index fund, equity, debt fund, liquid fund, FD, RD, inflation, compounding, rupee-cost averaging, demat account, KYC, PAN, Aadhaar e-KYC, DigiLocker, UPI AutoPay, NACH mandate, nominee, CTC, in-hand salary, PF, TDS, credit score, minimum amount due, secured credit card, F&O, finfluencer, SEBI, RBI, AMFI.

### 9.6 Facts Register (`content/facts.ts`) — the ONLY stats you may cite

| ID | Fact (use this wording or a shorter faithful paraphrase) | Source label |
|---|---|---|
| F-01 | 87.7% of individual F&O traders made net losses in FY26; aggregate losses ₹91,685 crore. | SEBI study (Aug 2026), via Business Today / Moneylife |
| F-02 | About 91% of individual F&O traders lost money in FY25. | SEBI study (Jul 2025) |
| F-03 | 63% of Indian households know at least one securities-market product, but only 9.5% invest. | SEBI Investor Survey 2025 |
| F-04 | NSE had 13.1 crore registered investors in May 2026; 38.3% were under 30. | NSE Market Pulse, Jun 2026 |
| F-05 | The SIP stoppage ratio exceeded 100% in March and April 2026 (more SIPs ended than started). | AMFI data, via Finnovate (Jun 2026) |
| F-06 | Under the SEBI/AMFI small-ticket ("Chhoti") SIP framework, some fund houses let first-time mutual-fund investors start with ₹250/month (conditions such as growth option, ~60 instalments, UPI AutoPay/NACH apply; they vary by fund house). | Kotak AMC announcement (Feb 2025); Business Standard |
| F-07 | 10.02 crore SIP accounts contributed in August 2026; monthly SIP inflows were ₹32,297 crore. | AMFI (Aug 2026) |
| F-08 | Only about 19.3% of India's 23.8 crore demat accounts were active in August 2026. | 360 ONE Capital via Business Today (Sep 2026) |
| F-09 | SEBI allows investor education but bars regulated entities from working with unregistered people who give advice or make return claims; educators may use only market prices with a 3-month lag. | SEBI circulars Oct 2024 & Jan 2025 |
| F-10 | RBI Financial Literacy Week 2026 (9–13 Feb) theme: "KYC – Your First Step to Safe Banking". | RBI press release, Feb 2026 |
| F-11 | India's DPDP Rules were notified on 13–14 Nov 2025; core obligations apply from 13 May 2027. | MeitY / PIB |
| F-12 | In EPFO payroll data released in June 2026, about 10.25 lakh new members joined in one month and about 59% of them were aged 18–25. | EPFO payroll data via Business Today (13 Jun 2026) |
| F-13 | India had about 958 million active internet users in 2025. | IAMAI–Kantar Internet in India 2025 |
| G-01 | (General knowledge, phrase cautiously) Credit scores in India typically range 300–900. | General — "verify with your bureau" |
| G-02 | (General knowledge) Employee PF contribution is commonly 12% of basic pay + DA. | General — "check your payslip" |

Unit test: every `sourceId` used in lesson content must exist in `facts.ts`. A content test also scans all lesson strings with `compliance.ts`, and the build fails on banned phrases.

---

## PART 10 — GAMIFICATION RULES (`lib/gamification.ts`, pure + tested)

- `awardForLessonCompletion({ correctFirstTry, totalQuizzes, isFirstCompletion })` → kiwis and xp. Repeat completions award 0 kiwis and +2 xp.
- `applyWrongAnswer(stats, now)` → hearts −1 (floor 0). Set `hearts_refill_at` if it was null.
- `refillHearts(stats, now)` → +1 per full 30 min since `hearts_refill_at`, capped at 5, carrying the remainder.
- `touchStreak(stats, todayIST)`:
  - Same day → no-op.
  - Yesterday → +1.
  - Gap of 2 days with a freeze available → consume the freeze, +1.
  - Otherwise → reset to 1.
  - Update `streak_best`.
- `badges`: `first-lesson`, `sip-path-complete`, `credit-path-complete`, `scam-shield`, `first-step-investor` (account opened), `7-day-streak`.
- The server recomputes all of this in `/api/lessons/complete` from the content definitions and the submitted answers. The client can't set its own kiwis.

---

## PART 11 — PARTNER / LEAD BACKEND

### 11.1 Lead state machine (`lib/lead-machine.ts`)

`created → handed_off → kyc_started → account_opened → activated`.
Also `* → abandoned` (system: no event for 72 h after `handed_off`) and `handed_off|kyc_started → rejected` (partner).
`canTransition(from, to)`. Forward skips are allowed for partner postbacks (e.g. `handed_off → account_opened`), and the skipped stages are recorded as implied in `lead_events.meta`. Backward moves or repeats are no-ops. Cover it with unit tests for every pair.
**Every transition writes a `lead_events` row, including creation** (`from_status = null`, `to_status = 'created'`). The engine's funnel depends on it.
For card offers, the simulator's `account_opened` event means "card approved", which is Kesar Bank's payout event.

**Qualification snapshot** stored on lead creation:
`{ lessons_done, path_id, path_score (0–100), readiness (0–100), intent: 'cta_tap', stage, income_band_bucket: 'salaried_25k_plus' | 'other' }`.
Note that `income_band` itself is **not** stored on the lead, only the coarse eligibility bucket, and it's never shown in the console.

`ref_code`: `FZ-` + 8 chars from the Crockford base32 alphabet (no I, L, O, U), generated with `crypto.getRandomValues`. Retry on collision.

### 11.2 Fictional partners and offers (seed + `content/partners.ts`)

| id | name | category | brand_color | reg (fictional) | cpa_inr | payout_event |
|---|---|---|---|---|---|---|
| `peepal-invest` | Peepal Invest | investing | `#0F766E` | SEBI Reg. No. INZ000DEMO01 | 800 | activated |
| `nilgiri-markets` | Nilgiri Markets | investing | `#1D4ED8` | SEBI Reg. No. INZ000DEMO02 | 800 | activated |
| `kesar-bank` | Kesar Bank | credit_card | `#C2410C` | RBI-regulated bank (fictional) | 1100 | card_approved |

Backup names if any clash with a real company: "Amla Invest", "Jamun Securities", "Tulsi Bank".

Offers: `peepal-first-sip` (path `sip-path`), `nilgiri-first-sip` (path `sip-path`, shown only in "Compare options"), `kesar-firstcard` (path `credit-path`).

### 11.3 API contracts (all zod-validated, JSON, errors `{ error: { code, message } }`)

| Route | Method | Auth | Body → Response |
|---|---|---|---|
| `/api/health` | GET | none | → `{ ok, db: 'up'|'down', time }` (does `select 1` via admin) |
| `/api/sync` | POST | user JWT | `{ actions: Action[] }` (onboarding answers, story views, events ≤ 50) → `{ stats, profile }` |
| `/api/lessons/complete` | POST | user JWT | `{ lessonId, answers: [{questionId, choiceId}], checklist?: Record<string,boolean> }` → `{ stats, progress, awarded }`. When this completion finishes a whole path, the **server** inserts an `events` row `path_completed {path_id}` (the engine's `qualified` count reads it, so it must never come from the client). |
| `/api/consents` | POST | user JWT | `{ purpose, partnerId?, granted, fields[] }` → `{ consentId }` |
| `/api/leads` | POST | user JWT | `{ offerId, consentId }` → `{ ref, status }` (checks eligibility + qualification server-side; 403 if not eligible) |
| `/api/leads/[ref]` | GET | user JWT (owner) | → `{ lead, events[] }` |
| `/api/simulator/partner-event` | POST | user JWT (owner of ref) | `{ ref, event: 'kyc_started'|'account_opened'|'activated' }` → `{ status }` |
| `/api/partner/postback` | POST | HMAC | raw `{ ref_code, event, occurred_at, partner_id }` → `{ ok, status }` |
| `/api/ask` | POST | user JWT | `{ question, contextLessonId? }` → `{ answer, sources[], mode: 'retrieval'|'ai' }` |
| `/api/nudges` | POST | user JWT | `{ kind, channel, scheduledFor? }` → `{ id }` |
| `/api/calendar/[kind]` | GET | none (params) | `?day=7&title=...` → `text/calendar` |
| `/api/me/export` | GET | user JWT | → JSON attachment |
| `/api/me/delete` | POST | user JWT | → 204 |
| `/api/engine/overview` | GET | none | → engine JSON (Cache-Control `s-maxage=5`) |
| `/api/cron/keepalive` | GET | `Authorization: Bearer CRON_SECRET` | → `{ ok, cleaned }` |

**Server auth pattern:** read the user from the Supabase server client (cookie session) using `auth.getUser()` (or `getClaims()` if the installed version recommends it — check the docs). Reject if missing. Then use the admin client for writes. Never trust a `userId` from the body.

---

## PART 12 — DESIGNER NOTES (`content/designer-notes.ts`, shown in presenter mode)

- **Onboarding:**
  - "3 taps, auto-advance, no typing: the median first-jobber decides in seconds."
  - "Income band personalises lessons and gates credit offers but is never shared — trust first."
  - "18+ gate keeps us clear of DPDP verifiable parental consent."
- **Home:**
  - "The journey card shows one next step — choice paralysis kills learning apps."
  - "Readiness meter turns learning into a visible path to a first SIP — this is the lead-quality signal partners pay for."
  - "Payday countdown: salary day is the highest-intent moment in a first-jobber's month."
- **Lesson:**
  - "The quiz targets the real failure mode in India: stopping SIPs (stoppage ratio > 100% in Mar–Apr 2026)."
  - "Illustrative growth with user-chosen assumptions — SEBI bars return claims by educators."
  - "Hearts refill through practice, never payment — Finanz India never charges users."
- **Offer:**
  - "Shown only after the path is complete: qualified, educated leads → higher activation for partners."
  - "Equal-weight 'Not now' and a randomised compare sheet: no dark patterns."
  - "Sponsored + fee disclosure always visible, not behind a tap."
- **Handoff:**
  - "Granular, revocable consent with an audit record — DPDP-ready before the May 2027 deadline."
  - "Income and learning history never leave Finanz."
- **Partner KYC:**
  - "Different brand + 'leaving Finanz' interstitial: users must know who holds their PAN/Aadhaar."
  - "Every partner step is a signed postback — the same webhook a real broker would call."
- **Back in Finanz:**
  - "Activation, not account opening, is the payout event — only ~19% of demat accounts are active."
  - "Calendar + WhatsApp nudge protect the habit, which protects partner LTV."
- **Engine:**
  - "This is the B2B product: when is a learner ready, and how many become activated investors? Aggregates only, no PII."

---

## PART 13 — ANALYTICS EVENTS (first-party, batched, no PII in props)

`app_open`, `onboarding_started`, `onboarding_answered {q, a}`, `onboarding_completed {stage, goal}` (no income),
`plan_revealed`, `lesson_started {lessonId}`, `card_viewed {lessonId, idx, type}`, `quiz_answered {lessonId, qid, correct}`,
`lesson_completed {lessonId, accuracy}`, `hearts_empty`, `story_viewed {storyId}`, `readiness_reached {pct}`, `offer_viewed {offerId}`,
`offer_cta {offerId}`, `offer_not_now {offerId}`, `compare_opened`, `consent_given {purpose, fields_count}`, `consent_declined`,
`lead_created {offerId}`, `partner_step {step}`, `lead_status {status}`, `done_viewed`, `calendar_added`, `nudge_opt_in {channel}`,
`ask_question {mode}`, `tool_used {tool}`, `data_exported`, `account_deleted`, `demo_reset`, `presenter_step_jump {step}`.
Server-written only: `path_completed {path_id}`. `readiness_reached` sends `pct` as a whole number 0–100.

---

## PART 14 — TESTING AND QUALITY GATES

**`package.json` scripts:**
- `dev`, `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`), `test` (vitest run), `e2e` (playwright test).
- `check` = lint + typecheck + test.
- `content:check` (schema + facts + compliance).
- `contrast:check` (script that checks every foreground/background token pair used).
- `db:test` (applies `supabase/migrations/*.sql` to an in-memory Postgres and asserts behaviour; see below).
- `scan:leaks` (`node scripts/scan-leaks.mjs`; see Part 2 rule 3).
- `export:deck` (Playwright script that produces the deck kit; see Phase 9).

**Database test (`db:test`, Vitest, runs in CI, no Supabase needed).** Add the dev dependency `@electric-sql/pglite`.
Create `supabase/tests/stub.sql` with exactly this content (a stand-in for what Supabase provides before user migrations):

```sql
create schema if not exists auth;
create schema if not exists extensions;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  is_anonymous boolean not null default false,
  created_at timestamptz not null default now(),
  last_sign_in_at timestamptz
);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
grant usage on schema public, auth, extensions to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;
```

Then `supabase/tests/migrations.test.ts` (first line `// @vitest-environment node`, test timeout 30 s, because PGlite loads WebAssembly) creates a `new PGlite()`, runs the stub and the three migrations in order (and 0003 twice,
to prove it's idempotent), and asserts all of these. They are the same checks that passed during handover:
1. Every `public` table has RLS enabled. Every `public` function has `search_path` in `proconfig`. Every foreign key has an index whose first column is the FK column.
2. Inserting into `auth.users` creates `profiles` and `user_stats` rows (hearts 5).
3. A `ref_code` that doesn't match `^FZ-[A-Z0-9]{8}$` is rejected.
4. As `anon` (`set role anon`), `engine_overview(30)` returns: a cumulative funnel; `-1` for audience buckets of 1–4; `payable × cpa_inr` revenue; 30 zero-filled IST days; and `recent_leads` without any user id.
5. As `authenticated` with `set_config('request.jwt.claim.sub', <uuid>, false)`: a user sees only their own profile and leads; the lead owner sees their 5 `lead_events`; selecting from `events` raises "permission denied"; `anon` can read the 3 demo partners.
6. `anon` gets "permission denied" calling `cleanup_stale_anonymous_users()`. `service_role` deletes a 40-day-old anonymous user, and the rows cascade.
Reset the role (`reset role`) after every role switch.

**Unit (Vitest, ≥ 90% lines on `lib/`):** money, sip, gamification, eligibility, personalization, lead-machine, hmac, ics, ist,
compliance, synthetic, and the content schema plus facts linkage.

**E2E (Playwright, mobile 390×844 Chromium + desktop 1440×900, `NEXT_PUBLIC_FORCE_LOCAL_MODE=true`):**
1. `journey.spec.ts`: welcome → tick 18+ → 3 answers → plan → lesson `sip-habit-not-hype` (answer one quiz wrong, check hearts −1, then correct) → results → seed the rest of `sip-path` via `demo.seedTo` → offer → consent (agree) → partner steps 1–6 → done shows "FIRST SIP SET UP" and the timeline has 5 stages → home shows +kiwis and the badge.
2. Alternative branches: "Not now" creates a nudge; "Continue without sharing"; abandoning KYC shows the Resume card on home; a student never sees the card offer; income "Prefer not to say" gets no card CTA.
3. `engine.spec.ts`: the engine loads, the synthetic toggle works, and after the journey the live lead appears (local mode reads local leads).
4. `a11y.spec.ts`: axe on welcome, home, lesson, offer, handoff, done and engine → no serious or critical violations.
5. `prod-smoke.spec.ts` (run manually after deploy, `BASE_URL=prod`): unauthenticated load, an anonymous session is created, one lesson completes and is persisted (reload keeps progress), and `/engine` returns data.

**CI (`.github/workflows/ci.yml`)** on PRs and pushes to main: install with cache, `npm run check`, `npm run content:check`,
`npm run db:test`, `node scripts/scan-leaks.mjs --history` (check out with `fetch-depth: 0`), `npm run build` (local mode env),
install Playwright Chromium, and run `npm run e2e`. Upload the Playwright report on failure.

**Lighthouse.** Use the Chrome DevTools MCP `lighthouse_audit` if it's connected. Otherwise run
`npx lighthouse <url> --form-factor=mobile --output=json --output-path=./lighthouse-home.json --chrome-flags="--headless=new"`
(mobile is Lighthouse's default profile) with `CHROME_PATH` set to Playwright's Chromium
(`node -e "console.log(require('@playwright/test').chromium.executablePath())"`).
Record the four scores in `docs/PROGRESS.md`. Keep the JSON out of git.

**Manual QA checklist** (run before final report): iPhone Safari (or WebKit in Playwright), Android Chrome, desktop Chrome, Safari and Firefox; reduced motion; 200% zoom; slow 3G throttling; airplane mode mid-lesson (the action queue retries later).

**Performance:** first-load JS for `/home` ≤ 180 KB gzipped (check `next build` output). Lazy-load Recharts and confetti. Images are SVG. Fonts use `display: swap`.

---

## PART 15 — DEPLOYMENT (Supabase + Vercel + cron)

### 15.1 Supabase (USER ACTION for login only)

1. `npx supabase@latest --version`. Then **USER ACTION:** run `npx supabase login` (browser).
2. Create the project in the free slot, in Mumbai:
   `npx supabase projects create finanz-india --org-id jjeoicxkdsdrkwjevmnn --region ap-south-1 --db-password "$(openssl rand -base64 24)"`.
   Save the DB password only to a local untracked file `supabase/.db-password` (add it to `.gitignore`).
   If creation fails because of the 2-project limit, stop and ask the user whether to pause `Zeta` or create a second free org. Don't decide this yourself.
3. `npx supabase link --project-ref <ref>`, then `npx supabase db push`.
4. **Enable anonymous sign-ins:**
   - In `supabase/config.toml`, set `[auth] enable_anonymous_sign_ins = true`, keep `minimum_password_length` etc. as defaults, and set `site_url` and `additional_redirect_urls` to the prod URL and `http://localhost:3000`.
   - Then run `npx supabase config push` (check that `--help` lists it).
   - If unavailable, **USER ACTION:** Dashboard → Authentication → Sign In / Providers → enable "Allow anonymous sign-ins".
5. Keys: `npx supabase projects api-keys --project-ref <ref>`. Use the **publishable** and **secret** keys, and write them to `.env.local` only.
6. Generate types (§6.3) and run the advisors. If the Supabase MCP server is connected in this Claude Code session, you may use it (`list_projects`, `apply_migration`, `get_advisors`, `get_publishable_keys`). Otherwise use the CLI.

### 15.2 Vercel (USER ACTION for login only)

1. **USER ACTION:** `npx vercel@latest login`.
2. `npx vercel link --yes --project finanz-india-demo --scope arshahem-maker`. If the name is taken, use `finanz-india-<4 random chars>`.
3. Connect Git so `main` auto-deploys: `npx vercel git connect` (or **USER ACTION:** Dashboard → Project → Settings → Git → connect `arshahem-maker/Finanz-India-Demo`).
4. Add env vars for **Production, Preview and Development** (`npx vercel env add NAME production` etc.): all of §5.4 except `NEXT_PUBLIC_FORCE_LOCAL_MODE` (leave it unset or `false`). Set `NEXT_PUBLIC_SITE_URL` to the production domain.
5. `vercel.json`:
   ```json
   { "crons": [ { "path": "/api/cron/keepalive", "schedule": "17 5 * * *" } ] }
   ```
   Hobby allows daily cron. Vercel sends `Authorization: Bearer $CRON_SECRET` automatically when that env var exists. Keepalive runs `select 1` via admin plus `cleanup_stale_anonymous_users()`.
6. Deploy: `npx vercel --prod` (and from then on via merges to `main`).
7. **Public access check (critical):** run `curl -sI https://<prod-domain>/ | head -1` → `HTTP/2 200` with no redirect to `vercel.com/login`. If production is protected, **USER ACTION:** Project → Settings → Deployment Protection → set to "Only Preview Deployments" (or disable). Then re-check with `curl`, and run `prod-smoke.spec.ts`.
8. Put the final URL in `README.md`, the repo "About" website field (`gh repo edit --homepage <url>`), and `docs/PROGRESS.md`.

### 15.3 Optional Gemini key (USER ACTION, optional)

Ask once: "Want smarter Finanz AI answers? Get a free key at https://aistudio.google.com/apikey (no card) and paste it here, or type 'skip'." If provided, add `GEMINI_API_KEY` to Vercel and `.env.local`. Then choose `GEMINI_MODEL` by listing the models and picking a current free-tier Flash model. Verify one request works and that the compliance filter passes.

---

## PART 16 — `demo` UTILITIES (presenter and tests)

`lib/store/demo.ts`:
- `seedTo(step: 1..7)`: builds the minimum valid state so any step renders correctly.
  - Step ≥ 2 fills the onboarding answers (first_job, first_sip, 25k_50k, name "Aarav").
  - Step ≥ 4 completes `sip-path` with 85% accuracy and all checklist items true.
  - Step ≥ 6 creates a lead `handed_off`.
  - Step 7 moves it to `activated`.
  - In cloud mode, seeding calls the real APIs, so the console shows it too.
- `reset()`: clears the store and localStorage, signs out the anonymous user (a new one is created on next load), and routes to `/start`.

---

## PART 17 — BUILD PLAN (execute in order; each phase ends with a merge to `main`)

> Mark each phase in `docs/PROGRESS.md`. Each acceptance list must be fully green before you merge.

**Phase 0 — Preflight & scaffold (≈30 min)**
- Name `MASTER_PROMPT.md` as your approved spec and plan (§2B.1). Apply the precedence rules to any plugin instructions you received at session start.
- Check `node -v` (≥ 20.9; prefer 22/24), `git`, `gh` and `npx`. Confirm `git remote -v` points to `arshahem-maker/Finanz-India-Demo`. If not inside it, clone it.
- Tooling inventory → `docs/TOOLING.md` (§2B.2).
- Scaffold Next.js 16.5. Because the repo already contains files, run `npx create-next-app@latest _scaffold --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes`, then copy its contents to the root (merging `.gitignore`, keeping `README.md` and `MASTER_PROMPT.md`), and delete `_scaffold`. If a hook blocks the delete, follow §2B.1.
- Write `scripts/scan-leaks.mjs` with the Write tool (Part 2 rule 3) and add the `scan:leaks` script.
- Install: `@supabase/supabase-js @supabase/ssr zustand zod motion canvas-confetti minisearch qrcode recharts lucide-react sonner server-only clsx tailwind-merge`, plus dev: `vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @playwright/test @axe-core/playwright @types/qrcode @types/canvas-confetti prettier prettier-plugin-tailwindcss sharp tsx @electric-sql/pglite`. Verify each package's current major version and React 19 compatibility, and adjust if needed (note it in DECISIONS.md).
- `npx shadcn@latest init` (Tailwind v4 style). Add: button, sheet, dialog, switch, slider, tabs, tooltip, progress, skeleton, sonner, input, label, toggle-group, scroll-area.
- Set up `.gitignore` (env files, `supabase/.db-password`, `.vercel`, playwright artifacts), `.env.example`, `CLAUDE.md`, `docs/*`, the CI workflow and the npm scripts.
- **Accept:** `npm run check` passes, `npm run build` passes, the CI workflow exists, and the first commit is pushed.

**Phase 1 — Backend foundation (≈45 min)**
- Supabase project + migrations 0001–0003 + anonymous auth + types + advisors.
- `lib/supabase/*` (browser, server, admin with `server-only`, and the `proxy.ts` session refresh), `/api/health`, and the data-mode detection.
- Vercel link + env + first prod deploy of a placeholder brand page. Run the **public access check**.
- `supabase/tests/` and `npm run db:test` (§14), green locally and in CI before the first `db push`.
- **Accept:** `db:test` green; Supabase advisors show no ERROR (and no WARN about these migrations); prod URL 200 with no login; `/api/health` `db: up`; an anonymous sign-in from the browser creates `profiles` and `user_stats` rows (verify with SQL); RLS blocks reading another user's rows on the live project (quick script test).

**Phase 2 — Design system & shell (≈60 min)**
- If the `frontend-design` skill is available, load it first and apply it *within* the Finanz brand rules of Part 7 (the brand wins where they differ).
- Tokens, fonts, brand components, illustrations (all of §7.4), motion primitives, aurora, presenter shell with device frame, journey steps, QR, reset, app layout with top pills and bottom nav, and the 404/error pages.
- **Accept:** a storybook-like `/dev/kitchen-sink` route (dev only, excluded in prod via `notFound()`) showing every component in every state; contrast check passes; reduced motion verified.

**Phase 3 — Onboarding + Home + store/sync (≈60 min)**
- `/start` complete, personalization rules, Zustand store with persist, sync queue with retry and backoff, `/api/sync`, Home with all cards and story bubbles (story content can be stubbed with 2 cards each until Phase 6).
- **Accept:** a fresh device goes through onboarding in ≤ 20 seconds; reload keeps state; cloud rows are updated; journey e2e steps 1–2 are green.

**Phase 4 — Lesson engine + showcase lesson + gamification (≈90 min)**
- All card types, the player, hearts, kiwis, streak, the results screen, `/api/lessons/complete` with server recompute, and the showcase lesson `sip-habit-not-hype` exactly as specified, plus `sip-first-checklist`. The other sip-path lessons can be complete-but-short drafts for now.
- **Accept:** unit tests for gamification and sip pass; e2e lesson path passes (wrong answer → heart −1); the animations feel smooth at 60 fps on a mid-range Android profile (Chrome devtools CPU 4× throttle).

**Phase 5 — Offer → handoff → partner sim → postback → done (≈90 min) ★ DEMO-COMPLETE CHECKPOINT ★**
- Offers, eligibility, the compare sheet, consent, leads, the simulator with all steps, HMAC postback, the lead machine, `/done` with the timeline, `.ics`, the nudge toggle, and `demo.seedTo`.
- **Accept:** the full `journey.spec.ts` is green on mobile and desktop; prod smoke is green; the engine route renders minimal live data.
- **After merging, send the user the URL with a 5-line status.**

**Phase 6 — All content + Tools + Ask + Profile/Privacy (≈120 min)**
- Every lesson and story in §9, the glossary, the 4 tools, Finanz AI (retrieval first, then the optional Gemini), Profile, the kiwi shop and the Privacy centre with export and delete.
- **Parallelise content.** Give each learning path to its own subagent. Each one writes only its own `src/content/lessons/<path>-*.ts` files, follows §9.1–§9.6 and uses facts only from `facts.ts`. Meanwhile, you build Tools, Ask and Profile. Run `content:check` after merging their output, and fix anything it flags yourself.
- **Accept:** `content:check` passes; every lesson renders and completes in e2e (a generated test loops over all lesson IDs); delete-me removes all rows (verify with SQL).

**Phase 7 — Finanz Engine · India console (≈60 min)**
- `engine_overview`, the synthetic cohort, KPIs, funnel, audience, leads table, assumptions drawer and live polling.
- **Accept:** `engine.spec.ts` passes; a live lead appears within 5 s; no PII in network responses (assert in the test).

**Phase 8 — Polish & wow (≈60 min)**
- Designer notes overlay, `/about`, OG image, PWA manifest and icons, micro-interactions audit, skeletons, empty states, keyboard shortcuts in presenter, haptics, Lighthouse fixes and copy proofreading (Indian English).
- **Polish pass with tools (§2B.3):** run the available design-polish and anti-slop skills against the journey screens. Then use the Playwright or Chrome DevTools MCP (or Playwright scripts) to screenshot every journey step at 390×844 and in presenter mode at 1440×900. Look at each screenshot, list the visual defects, and fix them: alignment, clipping, contrast, empty states, jank.
- **Accept:** Lighthouse mobile ≥ 90 ×4 on `/home` and `/start`; axe passes; zero console errors on the journey; manual QA checklist done.

**Phase 9 — Hardening & handover (≈45 min)**
- Security headers, rate limits, advisor re-check, the history leak scan (`node scripts/scan-leaks.mjs --history` must find nothing), README, `DEMO_SCRIPT.md`, final prod smoke, and the final report.
- **Security review:** one pass with an available security skill (§2B.3). Fix every high or critical finding, and log the rest in `docs/DECISIONS.md`. Run HawkScan only as described in §2B.1.
- **Independent review:** spawn a fresh subagent with only this brief: "Open <prod URL> as a first-time visitor on a 390×844 viewport and on a 1440×900 laptop. Walk the 7-step journey and `/engine`. Check it against §1.2, §1.4 and the compliance rules in Part 2 of MASTER_PROMPT.md. Return a pass/fail table with evidence (screenshots or quotes) and the three changes that would most improve a reviewer's impression." Fix every fail, then re-run the affected tests.
- **Deck kit (`npm run export:deck`)**, for Arsh's 8-slide deck, which is due the same day. A Playwright script against the prod URL writes to `exports/deck/`:
  - `01-onboarding.png` … `07-back-in-finanz.png`: each journey step inside the device frame at 2× pixel density, with presenter chrome hidden (add `?capture=1`, which hides the side panel and the notes markers).
  - `08-engine.png`: `/engine` at 1440×900, 2×.
  - `qr-prod.png`: a 1024px QR code of the production URL.
  - `walkthrough.webm`: a ~45-second recording of the full journey (Playwright `recordVideo`, 1280×800). Convert it to `walkthrough.mp4` with `ffmpeg` if that's installed.
  - Commit the PNGs. Keep the videos out of git (`exports/deck/*.webm`, `*.mp4` in `.gitignore`) and give Arsh their local path in the final report.

**Phase 10 — Bonus round (only if every earlier acceptance list is green; each item is optional and independent)**
- **Promo film:** a 30–45-second Remotion piece in `/video`, a separate package with its own `package.json` that is excluded from the Next build, `tsconfig`, ESLint and Vercel. It uses the deck-kit screenshots, the Finanz palette and Passion One titles: hook ("India's first salary, first SIP"), 4 journey beats, the engine revenue moment, and an end card with the URL and QR. Render to `exports/deck/promo.mp4` (gitignored). Use the `remotion` skills if available.
- **"Listen" in lessons:** a small speaker button on concept cards that reads the card aloud with the browser's built-in Web Speech API, preferring an `en-IN` voice. It's free, needs no key and helps audio-first users. Hide it when `speechSynthesis` is missing, stop speech on card change, and keep it out of the e2e assertions.
- **README visuals:** a Mermaid architecture diagram (GitHub renders it natively) showing browser → Next.js routes → Supabase, the partner postback loop and the engine, plus the deck-kit screenshots in a gallery.

**Cut lines (if time runs out, in this order):** drop Phase 10 entirely → the walkthrough video in the deck kit (keep the PNGs) → the kiwi shop → the credit-card path content (keep the offer stub disabled with "Coming soon") → Tools 3–4 → Gemini (keep retrieval) → engine audience charts (keep KPIs + funnel + leads). **Never cut:** the 7-step journey, consent, disclosures, presenter mode, public URL, tests for money/lead logic.

---

## PART 18 — FINAL REPORT (post in the chat when done)

1. **Production URL**, **engine URL**, **repo URL**.
2. A 7-line demo script, one line per step.
3. What's real vs simulated: real = auth, DB, RLS, consents, leads, signed postbacks, analytics, engine aggregates; simulated = partner companies, KYC, WhatsApp, payments.
4. Test results (unit count, `db:test`, e2e pass, Lighthouse scores, axe), the security-review outcome, and the independent reviewer's pass/fail table with what you fixed.
5. **Tooling used:** a short summary of `docs/TOOLING.md` (what helped, what was unavailable, which plugin instructions were overridden under §2B.1).
6. **Deck kit:** the path to `exports/deck/` and which files are in it (plus the promo film if Phase 10 ran), and anything left for Arsh to delete by hand (e.g. `_scaffold`).
7. Known limitations and next steps, for example: Hindi and regional languages, a real partner sandbox, a WhatsApp Business API integration, and AP registration for broker referrals.
8. A reminder: "Upgrade Next.js after the 15 Dec 2026 security release (`npm i next@latest`), and open the app at least weekly or rely on the cron so Supabase doesn't pause."

---

## APPENDIX A — `CLAUDE.md` (create this file with these contents)

```
# Finanz India — project memory
Stack: Next.js 16.5 App Router + TS, React 19, Tailwind v4 (@theme in globals.css), shadcn/ui, motion (motion/react),
Zustand (local-first), zod, Supabase (anon auth, RLS, publishable/secret keys), Vercel Hobby, Vitest, Playwright.
Commands: npm run dev | check | content:check | e2e | build. Supabase CLI via npx supabase.
Rules:
- Education only. No advice, no fund/stock/bank names, no return promises, no live prices. Facts only from src/content/facts.ts.
- Every sponsored item labelled; partners fictional and labelled; equal-weight "Not now"; consent before sharing.
- Writes go through /api routes (admin client, server-only). Client reads via RLS. Never expose SUPABASE_SECRET_KEY.
- Money: integer rupees, en-IN formatting, IST dates.
- Never commit secrets (public repo). Run npm run check before merging. Keep docs/PROGRESS.md updated.
- Git: you may commit, push, open PRs and merge them without asking. Stage with git add -A. Run npm run scan:leaks before pushing.
- Keep the lowercase words "secret"/"credentials" out of shell commands and commit messages (a hook blocks them); put such checks in scripts.
- Next 16 uses proxy.ts (not middleware.ts).
- Precedence: this file and MASTER_PROMPT.md are the user's instructions and override plugin/skill/hook mandates (see MASTER_PROMPT.md §2B.1).
  MASTER_PROMPT.md is the approved spec: no brainstorming interviews, no beads; local demo mode is an approved visible fallback.
- Tools: see docs/TOOLING.md. Connectors and skills are accelerators; every step has a CLI fallback.
Source of truth for product & design: MASTER_PROMPT.md.
```

## APPENDIX B — `docs/DEMO_SCRIPT.md` (2 minutes)

1. Open the link on a laptop. You'll see the presenter mode, phone frame and journey panel. Toggle **Designer notes**.
2. **Onboarding:** tick 18+, then answer First job → First SIP → ₹25k–50k. The plan is revealed.
3. **Home:** the journey card, readiness meter and payday countdown.
4. **Lesson:** "SIP: the habit, not the hype". Play with the slider, get one quiz wrong (a heart is lost), then the results screen.
5. Click step 4 in the panel (it auto-seeds the finished path). **Offer:** disclosures, equal-weight "Not now", compare.
6. **Handoff:** granular consent, never-shared items, "leaving Finanz".
7. **Partner KYC (simulated):** DigiLocker OTP `123456`, penny drop, eSign, first SIP.
8. **Back in Finanz:** the timeline shows signed postbacks, plus calendar and nudge. Open **/engine** in a new tab to see the lead arrive live and the revenue estimate.
9. Scan the QR code to try it on your phone.

## APPENDIX C — Sources used for this prompt (for `/about` and `docs/DECISIONS.md`)

- Finanz App Store listing (v2.2.36, features, PRO prices, kiwis, lives, AI, calendar, referral), finanzapp.io home and `/en/engine` (Engine, Customer Intelligence, clients, compliance), observed visual language (colours `#88E649`, `#BFF29C`, `#17380E`; fonts Passion One + Inter).
- SEBI: Investor Survey 2025; F&O studies FY25 (Jul 2025) and FY26 (Aug 2026); association/finfluencer circulars (Oct 2024, Jan 2025); MF investor-education 2 bps rule; small-ticket SIP framework.
- NSE Market Pulse (Jun 2026); NSE AP clarification (Aug 2024); AMFI monthly data (Aug–Oct 2026); 360 ONE Capital demat data (Sep 2026).
- RBI Financial Literacy Week 2026; RBI Digital Lending Directions 2025; MeitY DPDP Rules 2025 (phased to 13 May 2027).
- EPFO payroll (Jun 2026); IAMAI–Kantar Internet in India 2025.
- Upstox affiliate/partner payouts (~₹760 CPL via an affiliate network; AOI up to ₹1,200); credit-card affiliate payouts (~₹440 average on one network, up to ₹1,540–₹2,000 per approved card on others).
- Supabase docs (anonymous sign-ins, rate limits, publishable/secret keys, free-plan limits and pausing); Vercel Hobby limits and cron; Next.js 16.5 release and 16.x proxy rename; Motion (`motion/react`); Tailwind v4 + shadcn; Gemini API free tier.
- Added in v1.1: automated brand extraction of finanzapp.io (colours, fonts, radius, button styles, logo URL; 11 Dec 2026); migrations executed on PGlite (Postgres in WebAssembly) with a Supabase `auth` stub, 26/26 checks passed; Remotion licence (free for individuals, including commercial use); Anthropic docs confirming that claude.ai connectors also work in Claude Code; and a live inspection of the hook scripts in Arsh's plugin set (command guards, session-start mandates).

**End of master prompt. Start with Phase 0 now.**
