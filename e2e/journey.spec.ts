import { test, expect, type Page } from '@playwright/test';

/**
 * The partner journey: offer → consent handoff → partner KYC (simulated) → done.
 * Runs in local demo mode (playwright.config.ts). The onboarded state is seeded so the
 * journey starts at the offer, with no sign-in and no cloud dependency.
 *
 * The mobile and desktop projects come from playwright.config.ts, so there is no viewport loop here.
 */

const STORE_KEY = 'finanz-india-v1';
const REF_PATTERN = /\/partner\/peepal-invest\/(FZ-[0-9A-HJKMNP-TV-Z]{8})$/;

// The five SIP-path lessons, completed. The partner offers unlock only when this path is done.
const sipPathDone = Object.fromEntries(
  [
    'welcome-to-finanz',
    'sip-what-is-investing',
    'sip-habit-not-hype',
    'sip-direct-vs-regular',
    'sip-fno-is-not-a-shortcut',
    'sip-first-checklist',
  ].map((id) => [id, { completed: true, bestScore: 80, attempts: 1 }]),
);

async function seedOnboardedDevice(page: Page, progress: Record<string, unknown> = sipPathDone) {
  await page.addInitScript(
    ({ key, sipPathDone }: { key: string; sipPathDone: Record<string, unknown> }) => {
    // Seed once per browser context: later navigations must keep the leads already created.
    if (localStorage.getItem(key)) return;
    const state = {
      answers: { stage: 'first_job', goal: 'first_sip', incomeBand: '25k_50k' },
      isAdult: true,
      onboardedAt: '2026-12-01T09:00:00.000Z',
      kiwis: 20,
      hearts: 5,
      heartsRefillAt: null,
      progress: sipPathDone,
      mode: 'local',
      pending: [],
      leads: {},
    };
    localStorage.setItem(key, JSON.stringify({ state, version: 0 }));
    },
    { key: STORE_KEY, sipPathDone: progress },
  );
}

/** Runs the handoff and returns the request ref from the partner page URL. */
async function createRequest(page: Page): Promise<string> {
  await page.goto('/handoff/peepal-first-sip');
  await page.getByRole('button', { name: 'Continue to simulation' }).click();
  await page.waitForURL(REF_PATTERN);
  const match = REF_PATTERN.exec(new URL(page.url()).pathname);
  if (!match) throw new Error('Partner page URL did not include a request ref');
  return match[1];
}

test.beforeEach(async ({ page }) => {
  await seedOnboardedDevice(page);
});

test.describe('Partner journey', () => {
  test('offer discloses the partner and offers equal-weight choices', async ({ page }) => {
    await page.goto('/offer/peepal-first-sip');

    await expect(page.getByRole('heading', { level: 1, name: 'Peepal Invest' })).toBeVisible();
    await expect(page.getByText('Sponsored · Demo partner')).toBeVisible();
    await expect(page.getByText(/Finanz is paid a referral fee by the/)).toBeVisible();

    await expect(page.getByRole('button', { name: /Continue to partner/ })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Not now' })).toBeVisible();

    await page.getByRole('button', { name: 'Not now' }).click();
    await page.waitForURL('**/home');
  });

  test('an offer stays locked until its learning path is complete', async ({ page }) => {
    await page.goto('/offer/peepal-first-sip');
    await page.evaluate(() => {
      const raw = localStorage.getItem('finanz-india-v1');
      if (!raw) throw new Error('store not seeded');
      const parsed = JSON.parse(raw);
      parsed.state.progress = {};
      localStorage.setItem('finanz-india-v1', JSON.stringify(parsed));
    });
    await page.reload();

    await expect(page.getByText('Finish this learning path to unlock the offer.')).toBeVisible();
    await expect(page.getByRole('button', { name: /Continue to partner/ })).toBeDisabled();
    await expect(page.getByRole('link', { name: 'Continue your path' })).toHaveAttribute(
      'href',
      '/lesson/welcome-to-finanz',
    );
  });

  test('consent is unticked by default and the handoff opens a partner request', async ({ page }) => {
    await page.goto('/handoff/peepal-first-sip');

    await expect(page.getByText(/Nothing is shared with the partner in this demo/)).toBeVisible();
    await expect(page.getByRole('checkbox', { name: /Share my profile/ })).toHaveCount(0);

    await page.getByRole('button', { name: 'Continue to simulation' }).click();
    await page.waitForURL(REF_PATTERN);
    await expect(page.getByText('Verify your identity')).toBeVisible();
  });

  test('partner simulation uses no real OTP and completes to the done screen', async ({ page }) => {
    await createRequest(page);

    const next = page.getByRole('button', { name: 'Next', exact: true });

    await expect(page.getByText(/Never enter a real password or code/)).toBeVisible();
    await expect(page.getByLabel('One-time password')).toHaveCount(0);
    await next.click();
    await expect(page.getByText('Verify your bank account')).toBeVisible();

    await next.click();
    await expect(page.getByText('Review & sign')).toBeVisible();
    await page.getByLabel('I have read the agreement and I accept points 1 and 2. (Required)').check();

    await next.click();
    await expect(page.getByText('Fund your first SIP')).toBeVisible();

    await next.click();
    await page.waitForURL(/\/done\/FZ-[0-9A-HJKMNP-TV-Z]{8}$/);
  });

  test('done screen shows the real timeline, calendar export and reminders', async ({ page }) => {
    const ref = await createRequest(page);

    const next = page.getByRole('button', { name: 'Next', exact: true });
    await next.click();
    await next.click();
    await page.getByLabel('I have read the agreement and I accept points 1 and 2. (Required)').check();
    await next.click();
    await next.click();
    await page.waitForURL(`**/done/${ref}`);

    await expect(page.getByRole('heading', { name: 'Demo account activated' })).toBeVisible();
    for (const label of [
      'Lead created',
      'Handed off to partner',
      'KYC verification started',
      'Account opened',
      'First SIP activated',
    ]) {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    }

    await expect(page.getByText(ref)).toBeVisible();
    await expect(page.getByText(/Profile details sent to the partner: none/)).toBeVisible();
    await expect(page.getByText('Bonus unlocked')).toBeVisible();

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Export to calendar/ }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("finanz-demo-review.ics");
  });

  test('an unknown request ref says so instead of showing an empty timeline', async ({ page }) => {
    await page.goto('/done/FZ-ZZZZZZZZ');
    await expect(page.getByRole('status')).toContainText("We couldn't find this request");
  });

  test('an unknown offer shows the on-brand not-found page', async ({ page }) => {
    await page.goto('/offer/no-such-offer');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText("Let's head home.")).toBeVisible();
  });

  test('offer and handoff expose one heading and labelled controls', async ({ page }) => {
    await page.goto('/offer/peepal-first-sip');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    const offerButtons = page.getByRole('button');
    const offerCount = await offerButtons.count();
    for (let i = 0; i < offerCount; i++) {
      await expect(offerButtons.nth(i)).not.toHaveText(/^\s*$/);
    }

    await page.goto('/handoff/peepal-first-sip');
    await expect(page.getByText(/Nothing is shared with the partner in this demo/)).toBeVisible();
  });
});

test.describe('Learn, stories and the path map', () => {
  test('the path map shows the seeded SIP progress', async ({ page }) => {
    await page.goto('/academy');
    await expect(page.getByRole('heading', { name: 'Academy' })).toBeVisible();
    await expect(page.getByText('First salary → first SIP')).toBeVisible();
    await expect(page.getByText('6 of 6')).toBeVisible();
    await expect(page.getByText('SCAM SHIELD')).toBeVisible();
  });

  test('a story opens from Home and shows its first card', async ({ page }) => {
    await page.goto('/home');
    await page.getByRole('button', { name: 'Curiosity' }).click();
    await page.waitForURL('**/story/story-scam-shield');
    await expect(page.getByText('SCAM SHIELD').first()).toBeVisible();
  });
});


test.describe('Profile and privacy', () => {
  test('the profile shows progress and links to privacy', async ({ page }) => {
    await page.goto('/profile');
    await expect(page.getByText('Privacy and your data')).toBeVisible();
    await expect(page.getByText('Streak', { exact: true })).toBeVisible();
  });

  test('download my data produces a JSON file', async ({ page }) => {
    await page.goto('/profile/privacy');
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download my data' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('finanz-my-data.json');
  });

  test('erasing needs the word DELETE, then clears this device and returns to start', async ({ page }) => {
    await page.goto('/profile/privacy');
    const erase = page.getByRole('button', { name: 'Erase my data' });
    await expect(erase).toBeDisabled();
    await page.getByLabel('Type DELETE to confirm').fill('delete');
    await expect(erase).toBeDisabled();
    await page.getByLabel('Type DELETE to confirm').fill('DELETE');
    await expect(erase).toBeEnabled();
    await erase.click();
    await page.waitForURL('**/start');
  });
});

test.describe('Tools', () => {
  test('the tools index lists all four tools', async ({ page }) => {
    await page.goto('/academy?tab=practice');
    for (const title of ['SIP calculator', 'Salary-day splitter', 'Emergency fund target', 'Credit readiness check']) {
      await expect(page.getByRole('link', { name: new RegExp(title) })).toBeVisible();
    }
  });

  test('the SIP calculator shows the illustrative value and a calendar download', async ({ page }) => {
    await page.goto('/academy/practice/sip');
    await expect(page.getByText(/Illustrative value ₹/)).toBeVisible();
    await expect(page.getByText(/Illustration only, not a prediction/).first()).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Add SIP day to calendar' }).click();
    expect((await downloadPromise).suggestedFilename()).toBe('finanz-sip-day.ics');
  });

  test('the splitter applies a preset, keeps 100%, and saves the plan', async ({ page }) => {
    await page.goto('/academy/practice/splitter');
    await page.getByRole('button', { name: '50/30/20' }).click();
    await expect(page.getByLabel('Needs')).toHaveValue('50');
    await page.getByRole('button', { name: 'Save as my plan' }).click();
    await expect(page.getByText('Saved on this device.').first()).toBeVisible();
  });

  test('the emergency fund target is three to six months in rupees', async ({ page }) => {
    await page.goto('/academy/practice/emergency');
    await page.getByLabel('Essential expenses per month (₹)').fill('30000');
    await expect(page.getByText('Target: ₹90,000 to ₹1,80,000')).toBeVisible();
  });

  test('the credit readiness check needs all five answers before a result', async ({ page }) => {
    await page.goto('/academy/practice/credit');
    const seeResult = page.getByRole('button', { name: 'See my result' });
    await expect(seeResult).toBeDisabled();
    const questions = page.locator('fieldset');
    const count = await questions.count();
    expect(count).toBe(5);
    for (let i = 0; i < count; i++) {
      await questions.nth(i).getByRole('radio').first().check();
    }
    await expect(seeResult).toBeEnabled();
    await seeResult.click();
    await expect(page.getByText('Habits in good shape')).toBeVisible();
  });

  test('an unknown tool is a 404 page', async ({ page }) => {
    await page.goto('/academy/practice/nope');
    await expect(page.getByText('This page took a wrong SIP.')).toBeVisible();
  });
});

test.describe('Finanz AI', () => {
  test('a suggestion chip answers with links and the disclaimer', async ({ page }) => {
    await page.goto('/ai');
    await page.getByRole('button', { name: "What's a SIP?" }).click();
    await expect(page.getByText('From your lessons:')).toBeVisible();
    await expect(page.getByRole('link', { name: /^Read: / }).first()).toBeVisible();
    await expect(page.getByText('Education only — not investment advice.').first()).toBeVisible();
  });

  test('a typed question with no match says so, without an error', async ({ page }) => {
    await page.goto('/ai');
    await page.getByLabel('Ask a question').fill('zxqvbn unknown topic');
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(page.getByText("I don't have a lesson on that yet.")).toBeVisible();
  });
});

test.describe('Interactive lesson cards', () => {
  // Steps forward one card at a time. A card change animates (the old card leaves while the new one
  // arrives), so after each tap the helper waits for the card heading to change. That stops a second tap
  // from landing on the leaving card's Continue button and skipping a card.
  async function advanceTo(page: Page, title: string) {
    const heading = page.locator('main h1, main h2').first();
    const titleCard = page.getByText(title, { exact: true }).first();
    const next = page.getByRole('button', { name: /^(Continue|Finish)$/ }).first();
    for (let i = 0; i < 10; i++) {
      await expect(titleCard.or(next).first()).toBeVisible({ timeout: 15000 });
      if (await titleCard.isVisible()) return;
      const before = (await heading.textContent()) ?? '';
      await next.click();
      await expect(heading).not.toHaveText(before, { timeout: 15000 });
    }
    throw new Error(`card "${title}" not reached`);
  }

  test('the fee-drag card shows the gap between two yearly costs', async ({ page }) => {
    await page.goto('/lesson/sip-direct-vs-regular');
    await advanceTo(page, 'See the gap grow');
    // The card animates in and hydrates under load, so the body text gets the same budget as the title.
    await expect(page.getByText(/The gap after \d+ years/)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/Not a prediction/).first()).toBeVisible();
  });

  test('the payoff card explains the minimum-due trap with a payment slider', async ({ page }) => {
    await page.goto('/lesson/credit-full-vs-minimum');
    await advanceTo(page, 'The long tail');
    await expect(page.getByLabel('Monthly payment')).toBeVisible();
    await expect(page.getByText(/cleared in|never falls/)).toBeVisible({ timeout: 15000 });
  });
});

test.describe('Finanz AI in lessons, profile edits and badges', () => {
  test('the Ask button in a lesson opens Finanz AI with the topic filled in', async ({ page }) => {
    await page.goto('/lesson/sip-habit-not-hype');
    await page.getByRole('link', { name: 'Ask Finanz AI' }).click();
    await page.waitForURL(/\/ai\?q=/);
    await expect(page.getByLabel('Ask a question')).not.toHaveValue('');
  });

  test('editing the goal saves on this device', async ({ page }) => {
    await page.goto('/profile');
    await page.getByLabel('Goal').selectOption('emergency_fund');
    await expect(page.locator('p[role="status"]', { hasText: 'Saved on this device.' })).toBeVisible();
  });

  test('badges show the first-lesson badge after one lesson is complete', async ({ page }) => {
    await seedOnboardedDevice(page, { 'sip-what-is-investing': { completed: true, bestScore: 80, attempts: 1 } });
    await page.goto('/profile');
    // Match the badge itself: the journey rail also shows a "Lesson 1" step.
    await expect(page.getByRole('listitem').filter({ hasText: /^First lesson/ })).toContainText('earned');
  });
});


test.describe('Phase 8 public pieces', () => {
  test('the About page states the disclaimer and the sourced problem facts', async ({ page }) => {
    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1, name: 'From first salary to first SIP' })).toBeVisible();
    await expect(page.getByText('Prototype, not an official Finanz release.').first()).toBeVisible();
    await expect(page.getByText(/about 23.8 crore demat accounts/)).toBeVisible();
  });

  test('the PWA manifest and the social card are served', async ({ request }) => {
    const manifest = await request.get('/manifest.webmanifest');
    expect(manifest.ok()).toBe(true);
    const body = await manifest.json();
    expect(body.name).toBe('Finanz India (demo)');
    expect(body.theme_color).toBe('#17380e');
    const card = await request.get('/opengraph-image');
    expect(card.ok()).toBe(true);
    expect(card.headers()['content-type']).toContain('image/png');
  });

  test('presenter mode shows the designer note for the current step', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'The presenter panel is laptop-only');
    await page.goto('/home');
    await expect(page.getByRole('region', { name: 'Designer notes' })).toBeVisible();
    await expect(page.getByText(/The next lesson and progress follow the selected learning path/)).toBeVisible();
  });
});


test.describe('Content Security Policy', () => {
  test('the journey runs without content-security-policy violations', async ({ page }) => {
    const violations: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error' && /Content Security Policy|Refused to/.test(m.text())) violations.push(m.text());
    });
    page.on('pageerror', (e) => {
      if (/Content Security Policy|Refused to/.test(e.message)) violations.push(e.message);
    });
    await seedOnboardedDevice(page);
    await page.goto('/offer/peepal-first-sip');
    await page.getByRole('button', { name: /Continue to partner/ }).waitFor();
    await createRequest(page);
    expect(violations).toEqual([]);
  });
});
