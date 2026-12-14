import { test, expect } from '@playwright/test';
import { LESSONS } from '../src/content/lessons';
import { randomUUID } from 'node:crypto';

/**
 * Cloud-mode smoke test. It runs only against a live URL (BASE_URL=https://...), never in CI or
 * local runs. It uses the browser's anonymous Supabase session, so it creates real rows in the
 * demo database, which is expected for the demo.
 */
test.skip(!process.env.BASE_URL, 'Runs only against a live URL (set BASE_URL)');

// Live functions can cold-start, and the journey makes several signed calls. Allow more time than the default.
test.setTimeout(120_000);

const SIP_PATH = [
  'welcome-to-finanz',
  'sip-what-is-investing',
  'sip-habit-not-hype',
  'sip-direct-vs-regular',
  'sip-fno-is-not-a-shortcut',
  'sip-first-checklist',
];

test('partner journey completes in cloud mode with a real signed postback', async ({ page }) => {
  // The lesson screens record progress on the device as well as on the server. Seed the device
  // copy here, so the client gate passes; the server re-checks the path on its own.
  await page.addInitScript((ids: string[]) => {
    if (localStorage.getItem('finanz-india-v1')) return;
    const progress = Object.fromEntries(ids.map((id) => [id, { completed: true, bestScore: 80, attempts: 1 }]));
    const onboardedAt = new Date().toISOString();
    localStorage.setItem('finanz-india-v1', JSON.stringify({ state: { progress, isAdult: true, onboardedAt, answers: { stage: 'first_job', goal: 'first_sip', isAdult: true, onboardedAt } }, version: 0 }));
  }, SIP_PATH);

  // Load the app first so the anonymous session is created before the lead calls.
  await page.goto('/');
  await page.waitForURL(/\/(start|home)$/);

  // Wait for the anonymous session cookie, which the boot sign-in sets asynchronously.
  await expect
    .poll(async () => (await page.context().cookies()).some((c) => c.name.includes('auth-token')))
    .toBe(true);

  // Profile edits in cloud mode: the signed-in session may change its own display name.
  const profile = await page.request.patch('/api/profile', { data: { name: 'Smoke test' } });
  expect(profile.ok(), 'PATCH /api/profile').toBe(true);

  const exported = await page.request.get("/api/me/export");
  expect(exported.ok()).toBe(true);
  const expectedUserId = (await exported.json()).profile.id as string;
  const synced = await page.request.post('/api/sync', { data: { actions: [{ type: 'onboarding', id: randomUUID(), ownerId: expectedUserId, answers: { stage: 'first_job', goal: 'first_sip', isAdult: true, onboardedAt: new Date().toISOString() } }] } });
  expect(synced.ok()).toBe(true);

  // Complete the SIP path on the server, through the same route the lesson player uses.
  for (const lessonId of SIP_PATH) {
    const attempts = LESSONS[lessonId].cards.flatMap((card) => card.type === 'quiz' ? [{ questionId: card.id, choiceId: card.options.find((option) => option.correct)!.id }] : []);
    const checklists = LESSONS[lessonId].cards.flatMap((card) => card.type === 'checklist' ? [{ id: card.id, version: 1, items: card.items.map((item) => ({ id: item.id, status: 'skipped' })) }] : []);
    const polls = LESSONS[lessonId].cards.flatMap((card) => card.type === 'poll' ? [{ id: card.id, optionId: card.options[0].id }] : []);
    const res = await page.request.post('/api/lessons/complete', { data: { lessonId, attempts, polls, checklists, expectedUserId, operationId: randomUUID() } });
    expect(res.ok(), `completing ${lessonId}`).toBe(true);
  }

  await page.goto('/handoff/peepal-first-sip');
  await page.getByRole('button', { name: 'Continue to simulation' }).click();
  await page.waitForURL(/\/partner\/peepal-invest\/FZ-[0-9A-HJKMNP-TV-Z]{8}$/);
  const ref = new URL(page.url()).pathname.split('/').pop() as string;

  const next = page.getByRole('button', { name: 'Next', exact: true });
  await next.click();
  await expect(page.getByText('Verify your bank account')).toBeVisible();
  await next.click();
  await expect(page.getByText('Review & sign')).toBeVisible();
  await page.getByLabel('I have read the agreement and I accept points 1 and 2. (Required)').check();
  await next.click();
  await expect(page.getByText('Fund your first SIP')).toBeVisible();
  await next.click();

  await page.waitForURL(`**/done/${ref}`);
  await expect(page.getByRole('heading', { name: 'Demo account activated' })).toBeVisible();
  for (const label of ['Lead created', 'Handed off to partner', 'KYC verification started', 'Account opened', 'First SIP activated']) {
    await expect(page.getByText(label, { exact: true })).toBeVisible();
  }
});
