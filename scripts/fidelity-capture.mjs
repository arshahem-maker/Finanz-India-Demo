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
  await page.screenshot({ path: path.join(OUT, shot.file) });
  await context.close();
  console.log(`captured ${shot.file}`);
}
await browser.close();
