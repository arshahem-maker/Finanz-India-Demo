import { expect, test, type Page } from "@playwright/test";

/**
 * Kiwi shop (MASTER_PROMPT 8.11) and the /engine daily series. Local demo mode.
 */
const STORE_KEY = "finanz-india-v1";

async function seedDevice(page: Page, kiwis: number) {
  await page.addInitScript(
    ({ key, kiwis }: { key: string; kiwis: number }) => {
      if (localStorage.getItem(key)) return;
      const state = {
        answers: { stage: "first_job", goal: "first_sip", incomeBand: "25k_50k" },
        isAdult: true,
        onboardedAt: "2026-12-01T09:00:00.000Z",
        kiwis,
        hearts: 5,
        heartsRefillAt: null,
        progress: {},
        mode: "local",
        pending: [],
        leads: {},
        owned: [],
        theme: "lime",
        frame: "none",
      };
      localStorage.setItem(key, JSON.stringify({ state, version: 0 }));
    },
    { key: STORE_KEY, kiwis },
  );
}

test("the shop buys a profile frame, spends the kiwis, and equips it", async ({ page }) => {
  await seedDevice(page, 100);
  await page.goto("/shop");

  await page.getByRole("button", { name: "Buy · 40 kiwis" }).first().click();
  await expect(page.getByRole("status").filter({ hasText: "Gold frame added." })).toBeVisible();

  const after = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "{}").state,
    STORE_KEY,
  );
  expect(after.kiwis).toBe(60);
  expect(after.owned).toContain("frame-gold");

  await page.getByRole("button", { name: "Use" }).first().click();
  await expect(page.getByText("Equipped").first()).toBeVisible();
});

test("the shop refuses a purchase the balance cannot cover", async ({ page }) => {
  await seedDevice(page, 30);
  await page.goto("/shop");
  await expect(page.getByRole("button", { name: "Buy · 40 kiwis" }).first()).toBeDisabled();
  await expect(page.getByRole("button", { name: "Buy · 100 kiwis" })).toBeDisabled();
});

test("/engine shows the leads-per-day chart with a table for screen readers", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "Laptop layout only");
  await page.goto("/engine");
  // The audience section, including the daily chart, is part of the simulated cohort view and is off by default.
  await page.getByLabel("Show simulated cohort (n=2,000)").check();
  await expect(page.getByText("Leads per day, last 14 days (IST)")).toBeVisible();
  await expect(page.getByRole("table", { name: "Leads and activations per day" })).toHaveCount(1);
  await expect(page.getByRole("columnheader", { name: "Activated" })).toHaveCount(1);
});
