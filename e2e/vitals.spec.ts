import { test, expect, type Page } from "@playwright/test";
import path from "node:path";

// Interaction to next paint (MASTER_PROMPT_V2 §1.2.5): measured with the web-vitals library in a real
// browser run, through the learner's own taps. The budget is 200 ms at the 75th percentile; with a
// handful of taps the worst interaction must stay under it.
const INP_BUDGET_MS = 200;
const STORE_KEY = "finanz-india-v1";
const WEB_VITALS = path.resolve("node_modules/web-vitals/dist/web-vitals.iife.js");

async function seedOnboarded(page: Page) {
  await page.addInitScript((key: string) => {
    if (localStorage.getItem(key)) return;
    const onboardedAt = new Date().toISOString();
    const state = {
      answers: { stage: "first_job", goal: "first_sip", isAdult: true, onboardedAt },
      isAdult: true,
      onboardedAt,
      kiwis: 0,
      hearts: 5,
      heartsRefillAt: null,
      progress: {},
      mode: "local",
      pending: [],
      leads: {},
    };
    localStorage.setItem(key, JSON.stringify({ state, version: 0 }));
  }, STORE_KEY);
}

async function startInpRecording(page: Page) {
  await page.addScriptTag({ path: WEB_VITALS });
  await page.evaluate(() => {
    const vitals = (window as unknown as { webVitals: { onINP: (cb: (m: { value: number }) => void, opts?: object) => void } }).webVitals;
    (window as unknown as { __inp: number }).__inp = 0;
    vitals.onINP((metric) => {
      (window as unknown as { __inp: number }).__inp = metric.value;
    }, { reportAllChanges: true });
  });
}

// The bottom tab bar is the learner navigation; the presenter panel repeats the same names on desktop.
function tabBar(page: Page) {
  return page.getByRole("navigation", { name: "Main" });
}

async function readInp(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as { __inp: number }).__inp);
}

test("interaction to next paint stays under the budget on Home, Academy and Finanz AI", async ({ page }) => {
  await seedOnboarded(page);
  await page.goto("/home");
  await expect(page.getByRole("heading", { level: 1 }).or(page.getByText("Your personal path"))).toBeVisible();
  await startInpRecording(page);

  // Taps across the learner app: tab changes, a sheet, and a segmented control.
  await tabBar(page).getByRole("link", { name: "Academy" }).click();
  await expect(page).toHaveURL(/\/academy$/);
  await tabBar(page).getByRole("link", { name: "Finanz AI" }).click();
  await expect(page).toHaveURL(/\/ai$/);
  await tabBar(page).getByRole("link", { name: "Home" }).click();
  await expect(page).toHaveURL(/\/home$/);
  await page.getByRole("button", { name: /Streak/ }).click();
  await expect(page.getByRole("heading", { name: "Your streak" })).toBeVisible();

  const inp = await readInp(page);
  expect(inp, "INP on the learner taps (ms)").toBeLessThanOrEqual(INP_BUDGET_MS);
  test.info().annotations.push({ type: "INP", description: `${Math.round(inp)} ms` });
  console.log(`INP (worst learner tap): ${Math.round(inp)} ms`);
});
