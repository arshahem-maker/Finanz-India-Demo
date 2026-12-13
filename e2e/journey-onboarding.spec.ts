import { expect, test } from "@playwright/test";

// Journey steps 1 and 2: onboarding, then Home. Runs in local demo mode for determinism.
test("first visit goes through onboarding to Home, and progress survives a reload", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/start$/);

  await page.getByRole("checkbox", { name: /18 or older/i }).check();
  await page.getByRole("button", { name: /let.?s go/i }).click();

  await page.getByLabel("What would you like help with?").selectOption("first_sip");
  await page.getByLabel("Where are you in your journey?").selectOption("first_job");
  await page.getByRole("button", { name: "See my plan" }).click();

  await expect(page.getByRole("heading", { name: /Your plan is ready/i })).toBeVisible();
  await page.getByRole("button", { name: /Look around first/i }).click();

  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByText("Your personal journey", { exact: false })).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByText("Your personal journey", { exact: false })).toBeVisible();
});
