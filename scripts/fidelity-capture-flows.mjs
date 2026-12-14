// Captures the screens that need a flow to reach: onboarding steps 6 and 7, and the Lesson 1 chart card.
// Run against a production server: BASE_URL=http://localhost:3100 node scripts/fidelity-capture-flows.mjs
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://localhost:3100';
const OUT = path.resolve('docs/fidelity/ours');
const MOBILE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

async function newPage(browser) {
  const context = await browser.newContext(MOBILE);
  return { context, page: await context.newPage() };
}

async function onboardingTo(page, heading) {
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Get started' }).click();
  await page.waitForURL(/\/start$/);
  const cont = () => page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Investing (my first SIP)', exact: true }).click();
  await cont();
  await page.getByRole('button', { name: 'First job', exact: true }).click();
  await cont();
  await page.getByRole('button', { name: "I'm starting from zero", exact: true }).click();
  await cont();
  await cont();
  await page.getByRole('button', { name: "I'm 18 or older", exact: true }).click();
  await cont();
  await page.getByRole('heading', { name: heading }).waitFor();
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

{
  const { context, page } = await newPage(browser);
  await onboardingTo(page, 'From zero to your first investment');
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, 'feature-tiles.png') });
  await context.close();
}
{
  const { context, page } = await newPage(browser);
  await onboardingTo(page, 'From zero to your first investment');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('heading', { name: 'Build a habit!' }).waitFor();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, 'habit.png') });
  await context.close();
}
{
  // Lesson 1 chart card: a fresh learner, stepping with Continue until "What if we'd invested it?" shows.
  const { context, page } = await newPage(browser);
  await page.addInitScript(() => {
    const onboardedAt = '2026-12-01T09:00:00.000Z';
    localStorage.setItem('finanz-india-v1', JSON.stringify({ state: { answers: { stage: 'first_job', goal: 'first_sip', isAdult: true, onboardedAt }, isAdult: true, onboardedAt, kiwis: 0, hearts: 5, heartsRefillAt: null, progress: {}, mode: 'local', pending: [], leads: {} }, version: 0 }));
  });
  await page.goto(`${BASE}/lesson/welcome-to-finanz`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: "Let's start!", exact: true }).click();
  // Card 6 of Lesson 1 ("What if we'd invested it?") sits after five Continue taps from the first card.
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, 'lesson-chart.png') });
  await context.close();
}

await browser.close();
console.log('flow captures written to', path.relative(process.cwd(), OUT));
