// Captures our screens at 390x844 for the fidelity board (MASTER_PROMPT_V2 §3.5).
// Run against a production server: BASE_URL=http://localhost:3100 node scripts/fidelity-capture.mjs
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://localhost:3100';
const OUT = path.resolve('docs/fidelity/ours');
const STORE_KEY = 'finanz-india-v1';
const SHOTS = [
  { file: 'splash.png', route: '/' },
  { file: 'onboarding-1.png', route: '/start', seeded: false },
  { file: 'home.png', route: '/home', seeded: true },
  { file: 'academy.png', route: '/academy', seeded: true },
  { file: 'news.png', route: '/news', seeded: true },
  { file: 'shop.png', route: '/shop', seeded: true },
  { file: 'profile.png', route: '/profile', seeded: true },
  { file: 'kiwi-party.png', route: '/kiwi-party', seeded: true },
  { file: 'ai.png', route: '/ai', seeded: true },
  { file: 'lesson-intro.png', route: '/lesson/welcome-to-finanz', seeded: true },
  { file: 'lesson-list.png', route: '/lesson/welcome-to-finanz', seeded: true, advance: { buttons: ["Let's start!", 'Continue'], until: 'How many times' } },
  { file: 'lesson-quiz.png', route: '/lesson/welcome-to-finanz', seeded: true, advance: { buttons: ['Let\'s start!', 'Continue'], until: 'Test yourself' } },
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
for (const shot of SHOTS) {
  // A fresh context per screen: a shared one would keep the empty state the earlier screens wrote.
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  if (shot.seeded) {
    await page.addInitScript((key) => {
      if (localStorage.getItem(key)) return;
      const state = {
        answers: { stage: 'first_job', goal: 'first_sip', name: 'Asha' },
        isAdult: true,
        onboardedAt: '2026-12-01T09:00:00.000Z',
        kiwis: 18000,
        hearts: 5,
        heartsRefillAt: null,
        progress: {},
        mode: 'local',
        pending: [],
        leads: {},
      };
      localStorage.setItem(key, JSON.stringify({ state, version: 0 }));
    }, STORE_KEY);
  }
  await page.goto(`${BASE}${shot.route}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  // Lesson screens: step forward with the button named in `until` (e.g. "Continue") until the given text shows.
  if (shot.advance) {
    for (let i = 0; i < 8; i++) {
      const target = page.getByText(shot.advance.until, { exact: false }).first();
      if (await target.waitFor({ timeout: 1200 }).then(() => true, () => false)) break;
      for (const name of shot.advance.buttons) {
        const button = page.getByRole('button', { name, exact: true }).first();
        if (await button.isVisible().catch(() => false)) {
          await button.click({ timeout: 3000 }).catch(() => undefined);
          break;
        }
      }
      await page.waitForTimeout(350);
    }
  }
  await page.screenshot({ path: path.join(OUT, shot.file) });
  await context.close();
  console.log(`captured ${shot.file}`);
}
await browser.close();
