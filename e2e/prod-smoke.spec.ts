import { test, expect } from '@playwright/test';

/**
 * Cloud-mode smoke test. It runs only against a live URL (BASE_URL=https://...), never in CI or
 * local runs. It uses the browser's anonymous Supabase session, so it creates real rows in the
 * demo database, which is expected for the demo.
 */
test.skip(!process.env.BASE_URL, 'Runs only against a live URL (set BASE_URL)');

test('partner journey completes in cloud mode with a real signed postback', async ({ page }) => {
  // Load the app first so the anonymous session is created before the lead calls.
  await page.goto('/');
  await page.waitForURL(/\/(start|home)$/);

  await page.goto('/handoff/peepal-first-sip');
  await page.getByRole('button', { name: 'Next: Partner account' }).click();
  await page.waitForURL(/\/partner\/peepal-invest\/FZ-[0-9A-HJKMNP-TV-Z]{8}$/);
  const ref = new URL(page.url()).pathname.split('/').pop() as string;

  const next = page.getByRole('button', { name: 'Next', exact: true });
  await page.getByLabel('One-time password').fill('123456');
  await next.click();
  await expect(page.getByText('Verify your bank account')).toBeVisible();
  await next.click();
  await expect(page.getByText('Review & sign')).toBeVisible();
  await next.click();
  await expect(page.getByText('Fund your first SIP')).toBeVisible();
  await next.click();

  await page.waitForURL(`**/done/${ref}`);
  await expect(page.getByRole('heading', { name: 'Account Activated' })).toBeVisible();
  for (const label of ['Lead created', 'Handed off to partner', 'KYC verification started', 'Account opened', 'First SIP activated']) {
    await expect(page.getByText(label, { exact: true })).toBeVisible();
  }
});
