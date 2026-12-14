import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Accessibility: axe finds no serious or critical issues on the journey and content screens
 * (MASTER_PROMPT §1.4). Runs in local demo mode with an onboarded, path-complete device.
 */
// A full axe scan is slow when the suite runs in parallel. The budget covers the scan, not a weaker check.
test.setTimeout(90_000);

const STORE_KEY = 'finanz-india-v1';
const SIP_PATH = ['welcome-to-finanz', 'sip-what-is-investing', 'sip-habit-not-hype', 'sip-direct-vs-regular', 'sip-fno-is-not-a-shortcut', 'sip-first-checklist'];

async function seed(page: Page) {
  await page.addInitScript(
    ({ key, ids }: { key: string; ids: string[] }) => {
      if (localStorage.getItem(key)) return;
      const progress = Object.fromEntries(ids.map((id) => [id, { completed: true, bestScore: 80, attempts: 1 }]));
      const state = {
        answers: { stage: 'first_job', goal: 'first_sip', incomeBand: '25k_50k', name: 'Asha' },
        isAdult: true,
        onboardedAt: '2026-12-01T09:00:00.000Z',
        kiwis: 20,
        hearts: 5,
        heartsRefillAt: null,
        progress,
        mode: 'local',
        pending: [],
        leads: {},
      };
      localStorage.setItem(key, JSON.stringify({ state, version: 0 }));
    },
    { key: STORE_KEY, ids: SIP_PATH },
  );
}

const SCREENS = [
  '/home',
  '/offer/peepal-first-sip',
  '/handoff/peepal-first-sip',
  '/academy',
  '/academy?tab=practice',
  '/academy/practice/sip',
  '/academy/practice/credit',
  '/ai',
  '/news',
  '/news/news-who-can-advise',
  '/kiwi-party',
  '/shop',
  '/profile',
  '/profile/privacy',
  '/engine',
  '/about',
  '/lesson/sip-habit-not-hype',
  '/story/story-scam-shield',
  '/partner/peepal-invest/FZ-ABCDEFGH',
];

test.beforeEach(async ({ page }) => {
  // Scan with reduced motion on. The app honours it (aurora and drifts stop), so animations cannot be
  // mid-transition when axe reads colours. That mid-transition state caused the intermittent failures.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seed(page);
});

for (const path of SCREENS) {
  test(`no serious or critical accessibility issues on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('main, h1').first()).toBeVisible();
    // Scan only after the app has hydrated. Before that, controls such as a locked offer's button are
    // disabled, and a disabled button is faded, which axe reads as low contrast.
    await page.waitForLoadState('networkidle');
    // Slower engines (WebKit) can reach network idle before hydration ends. Poll until the page settles:
    // a lasting violation still fails after the timeout, a pre-hydration faded state does not.
    await expect
      .poll(
        async () => {
          const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
          return results.violations
            .filter((v) => v.impact === 'serious' || v.impact === 'critical')
            .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
        },
        { message: `${path} has blocking axe violations`, timeout: 5000, intervals: [250, 500, 1000] },
      )
      .toEqual([]);
  });
}
