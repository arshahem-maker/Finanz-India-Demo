import { test, expect } from "@playwright/test";

test("observed and simulated data remain separate and no individual referrals appear", async ({ page }) => {
  await page.goto("/engine");
  await expect(page.getByRole("heading", { name: /Finanz Engine · India/ })).toBeVisible();
  await expect(page.getByText(/Observed demo data is unavailable/)).toBeVisible();
  const simulation = page.getByLabel("Show simulated cohort (n=2,000)");
  await expect(simulation).not.toBeChecked();
  await expect(page.getByRole("region", { name: "Leads table" })).toHaveCount(0);
  await simulation.check();
  await expect(page.getByText("Synthetic data for illustration.")).toBeVisible();
  await expect(page.getByText("Est. partner revenue")).toBeVisible();
  await expect(page.getByText("Confirmed partner receipts")).toBeVisible();
  await simulation.uncheck();
  await expect(page.getByText(/Observed demo data is unavailable/)).toBeVisible();
});

test("forecast is explicitly hypothetical and available without the simulated cohort", async ({ page }) => {
  await page.goto("/engine");
  await page.getByText("12-month illustrative forecast").click();
  await expect(page.getByText(/All inputs are assumptions/)).toBeVisible();
  await expect(page.getByText(/4,932 active learners/)).toBeVisible();
});
