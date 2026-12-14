import { expect, test } from "@playwright/test";

import { walkOnboarding } from "./onboarding-helpers";

// Journey steps 1 and 2: the splash, the eight onboarding steps, then Home. Runs in local demo mode.
test("first visit goes through onboarding to Home, and progress survives a reload", async ({ page }) => {
  await walkOnboarding(page);
  await page.getByRole("button", { name: /Look around first/i }).click();

  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByText("Your personal path", { exact: false })).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByText("Your personal path", { exact: false })).toBeVisible();
});
