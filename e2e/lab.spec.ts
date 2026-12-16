import { expect, test } from "@playwright/test";

// Setup shortcut: a stored learner record, so the check can prove the lab leaves it untouched.
const learner = JSON.stringify({
  state: {
    answers: { stage: "first_job", goal: "first_sip" },
    isAdult: true,
    onboardedAt: "2026-12-01T09:00:00.000Z",
    kiwis: 40,
  },
  version: 1,
});
const seedLearner = (record: string) => {
  if (localStorage.getItem("finanz-india-v1")) return;
  localStorage.setItem("finanz-india-v1", record);
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(seedLearner, learner);
});

test("the lab says it is a simulation, and is not indexed", async ({ page }) => {
  await page.goto("/lab/it");
  await expect(page.getByRole("note")).toContainText("Simulation. Sample data only.");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("a switch changes the address bar, and the preset survives it", async ({ page }) => {
  await page.goto("/lab/it");
  await page.getByLabel("Tax season").check();
  await expect(page).toHaveURL(/switches=tax-season/);
  await expect(page).toHaveURL(/preset=it-complete/);
  await expect(page.getByLabel("Tax season")).toBeChecked();
});

test("a conflicting switch is turned off and the reason is shown", async ({ page }) => {
  await page.goto("/lab/in?preset=in-first-salary");
  await page.getByLabel("Debt over 40% of income").check();
  const call = page.getByLabel("Simulated call (never a real call)");
  await expect(call).not.toBeChecked();
  // A conflicting action is rejected synchronously. check() requires it to become checked.
  await call.click();
  await expect(page.getByLabel("Simulated call (never a real call)")).not.toBeChecked();
  await expect(page.getByText("cannot be on together")).toBeVisible();
});

test("an unknown preset falls back to the default and says so", async ({ page }) => {
  await page.goto("/lab/it?preset=../../admin");
  await expect(page.getByText(/is not a lab preset/)).toBeVisible();
  await expect(page.getByRole("radio", { name: "Italia, complete" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
});

test("an unknown market is not found", async ({ page }) => {
  const response = await page.goto("/lab/fr");
  expect(response?.status()).toBe(404);
});

test("using the lab leaves the learner's stored record unchanged", async ({ page }) => {
  await page.goto("/lab/in?preset=in-first-salary");
  const before = await page.evaluate(() => localStorage.getItem("finanz-india-v1"));
  await page.getByLabel("Tax season").check();
  await page.getByRole("radio", { name: "Nothing to optimize" }).click();
  await page.getByRole("link", { name: "Reset to defaults" }).click();
  await expect(page).toHaveURL(/\/lab\/in(\?.*)?$/);
  const after = await page.evaluate(() => localStorage.getItem("finanz-india-v1"));
  expect(after).toBe(before);
});
