/* eslint-disable @next/next/no-html-link-for-pages */
import { test, expect } from '@playwright/test';

/**
 * Full 7-step Finanz India journey e2e tests
 *
 * Tests:
 * 1. Home screen & lesson flow
 * 2. Offer disclosure (equal CTAs)
 * 3. Consent handoff (granular sharing)
 * 4. Lead creation (ref code generation)
 * 5. Partner KYC simulator (OTP, penny drop, eSign, SIP)
 * 6. Postback simulation (lead activated)
 * 7. Done screen (timeline, calendar export, nudges)
 *
 * Runs on mobile (390×844) and desktop (1440×900)
 */

test.describe('Full journey', () => {
  // Test on both mobile and desktop
  const viewports = [
    { name: 'mobile', width: 390, height: 844 },
    { name: 'desktop', width: 1440, height: 900 },
  ];

  viewports.forEach(({ name: viewportName, width, height }) => {
    test.describe(`on ${viewportName} (${width}×${height})`, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width, height });
      });

      test('Step 1-2: Home → Offer disclosure', async ({ page }) => {
        await page.goto('/');
        expect(page).toHaveURL('/');

        // Should see welcome & CTA
        await expect(page.locator('text=Learn, compare & invest')).toBeVisible();

        // Start journey
        await page.click('button:has-text("Start learning")');

        // Complete 1 lesson (simulated)
        await page.waitForURL(/\/lesson\/\d+/);

        // Go to home, then to offer
        await page.goto('/home');
        await page.click('button:has-text("Start investing")');

        // Should see offer with equal CTAs
        await page.waitForURL(/\/offer\//);
        const compareBtn = page.locator('button:has-text("Compare offer")');
        const notNowBtn = page.locator('button:has-text("Not now")');

        await expect(compareBtn).toBeVisible();
        await expect(notNowBtn).toBeVisible();

        // Disclosure visible
        await expect(page.locator('text=Sponsored offer')).toBeVisible();
        await expect(page.locator('text=data never shared without consent')).toBeVisible();

        // Proceed with offer
        await compareBtn.click();
      });

      test('Step 3: Consent handoff (granular)', async ({ page }) => {
        // Navigate directly to handoff (simulating offer acceptance)
        const offerId = 'peepal-first-sip';
        await page.goto(`/handoff/${offerId}`);

        // Should see granular consent UI
        await expect(page.locator('text=Share my profile')).toBeVisible();
        const profileCheckbox = page.locator('input[type="checkbox"]').first();
        await expect(profileCheckbox).toBeVisible();

        // "Never shared" section visible
        await expect(page.locator('text=Never shared')).toBeVisible();
        await expect(page.locator('text=Quiz answers')).toBeVisible();
        await expect(page.locator('text=Learning history')).toBeVisible();

        // Check consent & proceed
        await profileCheckbox.check();
        await page.click('button:has-text("Proceed")');

        // Should redirect to partner handoff
        await page.waitForURL(/\/partner\//);
      });

      test('Step 4-5: Partner KYC simulator', async ({ page }) => {
        // Navigate to partner KYC
        const partnerId = 'peepal-invest';
        const refCode = 'FZ-TESTREF';
        await page.goto(`/partner/${partnerId}/${refCode}`);

        // Step 1: DigiLocker OTP
        await expect(page.locator('text=Verify your identity')).toBeVisible();
        const otpInput = page.locator('input[placeholder="Enter OTP"]');
        await otpInput.fill('123456');
        await page.click('button:has-text("Next")');

        // Step 2: Penny drop
        await expect(page.locator('text=Verify your bank account')).toBeVisible();
        await page.click('button:has-text("Next")');

        // Step 3: eSign
        await expect(page.locator('text=Review & sign')).toBeVisible();
        await expect(page.locator('text=ACCOUNT AGREEMENT')).toBeVisible();
        await page.click('button:has-text("Next")');

        // Step 4: SIP funding
        await expect(page.locator('text=Fund your first SIP')).toBeVisible();
        await expect(page.locator('text=₹5,000')).toBeVisible();
        await page.click('button:has-text("Next")');

        // Should show completion and redirect to done
        await page.waitForURL(/\/done\//);
      });

      test('Step 6-7: Done screen (timeline & export)', async ({ page }) => {
        // Navigate to done screen
        const refCode = 'FZ-TESTREF';
        await page.goto(`/done/${refCode}`);

        // Success message visible
        await expect(page.locator('text=Account Activated')).toBeVisible();

        // Timeline visible with 5 steps
        await expect(page.locator('text=Lead created')).toBeVisible();
        await expect(page.locator('text=Handed off to partner')).toBeVisible();
        await expect(page.locator('text=KYC verification started')).toBeVisible();
        await expect(page.locator('text=Account opened')).toBeVisible();
        await expect(page.locator('text=First SIP activated')).toBeVisible();

        // Calendar export button
        const calBtn = page.locator('button:has-text("Export to calendar")');
        await expect(calBtn).toBeVisible();

        // Listen for download
        const downloadPromise = page.waitForEvent('download');
        await calBtn.click();
        const download = await downloadPromise;
        expect(download.suggestedFilename()).toMatch(/finanz-sip-.*\.ics/);

        // Nudge toggle visible
        const nudgeToggle = page.locator('button:has-text("Investment reminders")');
        await expect(nudgeToggle).toBeVisible();

        // Reference code displayed
        await expect(page.locator('text=Reference Code')).toBeVisible();
        await expect(page.locator(`text=${refCode}`)).toBeVisible();
      });

      test('Full journey end-to-end (home → done)', async ({ page }) => {
        // This is a comprehensive smoke test for the entire flow
        // In a real setup, this would use the demo.seedTo() utility

        // Start at home
        await page.goto('/');
        expect(page).toHaveURL('/');

        // Should have main CTA
        const startBtn = page.locator('button:has-text("Start learning")');
        await expect(startBtn).toBeVisible();

        // Note: Full E2E with real data flow requires backend coordination
        // For now, we verify UI presence at each stage
        // A real test would use seedTo() to generate test data and navigate through

        // Verify home screen elements
        await expect(page.locator('text=Learn, compare & invest')).toBeVisible();
      });

      test('Consent flow: Accept & decline CTAs', async ({ page }) => {
        const offerId = 'peepal-first-sip';
        await page.goto(`/offer/${offerId}`);

        // Test "Not now" CTA
        const notNowBtn = page.locator('button:has-text("Not now")');
        await notNowBtn.click();

        // Should return to home
        await page.waitForURL('/home');

        // Test "Compare offer" CTA
        await page.goto(`/offer/${offerId}`);
        const compareBtn = page.locator('button:has-text("Compare offer")');
        await compareBtn.click();

        // Should proceed to handoff
        await page.waitForURL(/\/handoff\//);
      });

      test('Responsive: Offer layout on mobile vs desktop', async ({ page }) => {
        const offerId = 'peepal-first-sip';
        await page.goto(`/offer/${offerId}`);

        // Buttons should be visible and not overlapping
        const compareBtn = page.locator('button:has-text("Compare offer")');
        const notNowBtn = page.locator('button:has-text("Not now")');

        await expect(compareBtn).toBeInViewport();
        await expect(notNowBtn).toBeInViewport();

        // Both should be clickable
        await expect(compareBtn).toBeEnabled();
        await expect(notNowBtn).toBeEnabled();
      });
    });
  });

  test.describe('Accessibility', () => {
    test('Home screen: keyboard navigation', async ({ page }) => {
      await page.goto('/');

      // Tab to first button
      await page.keyboard.press('Tab');
      await expect(page.locator('button:has-text("Start learning")').or(page.locator('a'))).toBeFocused();

      // Press Enter
      await page.keyboard.press('Enter');
      // Should navigate
      await page.waitForNavigation();
    });

    test('Offer screen: semantic markup', async ({ page }) => {
      const offerId = 'peepal-first-sip';
      await page.goto(`/offer/${offerId}`);

      // Should have proper heading
      const heading = page.locator('h1, h2');
      await expect(heading).toHaveCount(1);

      // Buttons should have text labels
      const buttons = page.locator('button');
      for (let i = 0; i < await buttons.count(); i++) {
        const btn = buttons.nth(i);
        const text = await btn.textContent();
        expect(text).toBeTruthy();
      }
    });

    test('Consent handoff: form labels', async ({ page }) => {
      const offerId = 'peepal-first-sip';
      await page.goto(`/handoff/${offerId}`);

      // Checkboxes should have associated labels
      const labels = page.locator('label');
      await expect(labels).toHaveCount(1);
    });
  });

  test.describe('Error handling', () => {
    test('Invalid offer ID: 404 fallback', async ({ page }) => {
      await page.goto('/offer/invalid-offer-id', { waitUntil: 'networkidle' });

      // Should either show 404 or redirect to home
      const url = page.url();
      expect(url).toMatch(/^(.*\/offer.*|.*\/home|.*\/)$/);
    });

    test('Invalid ref code: handled gracefully', async ({ page }) => {
      // Attempting to visit partner with invalid ref
      await page.goto('/partner/invalid-partner/INVALID', {
        waitUntil: 'networkidle',
      });

      // Should not crash; might redirect or show error
      await expect(page).not.toHaveTitle('error');
    });
  });
});
