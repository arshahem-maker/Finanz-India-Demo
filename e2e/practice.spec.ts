import { expect, test, type Page } from "@playwright/test";

/**
 * Practice to refill (MASTER_PROMPT §8.3). Local demo mode. The device has finished the SIP path, and
 * hearts start at zero, so the lesson's quiz shows the out-of-hearts screen.
 */
const STORE_KEY = "finanz-india-v1";
const SIP_PATH = [
  "welcome-to-finanz",
  "sip-what-is-investing",
  "sip-habit-not-hype",
  "sip-direct-vs-regular",
  "sip-fno-is-not-a-shortcut",
  "sip-first-checklist",
];

async function seedNoHearts(page: Page, ids: string[] = SIP_PATH) {
  await page.addInitScript(
    ({ key, ids }: { key: string; ids: string[] }) => {
      if (localStorage.getItem(key)) return;
      const progress = Object.fromEntries(
        ids.map((id) => [id, { completed: true, bestScore: 80, attempts: 1 }]),
      );
      const state = {
        answers: { stage: "first_job", goal: "first_sip", incomeBand: "25k_50k" },
        isAdult: true,
        onboardedAt: "2026-12-01T09:00:00.000Z",
        kiwis: 20,
        hearts: 0,
        heartsRefillAt: Date.now() + 30 * 60 * 1000,
        progress,
        mode: "local",
        pending: [],
        leads: {},
      };
      localStorage.setItem(key, JSON.stringify({ state, version: 0 }));
    },
    { key: STORE_KEY, ids },
  );
}

test("out of hearts offers practice, and practice refills hearts", async ({ page }) => {
  await seedNoHearts(page);
  await page.goto("/lesson/sip-habit-not-hype");

  await page.getByRole("button", { name: "Continue" }).click(); // intro
  await page.getByRole("button", { name: "Continue" }).click(); // what you'll learn
  await page.getByRole("button", { name: "Continue" }).click(); // concept
  await page.getByRole("button", { name: "Continue" }).click(); // slider

  await expect(page.getByRole("heading", { name: /Out of hearts/ })).toBeVisible();
  await expect(page.getByText(/The next one returns in/)).toBeVisible();
  await page.getByRole("button", { name: "Practice to refill" }).click();

  await expect(page).toHaveURL(/\/review\?from=sip-habit-not-hype/);
  await expect(page.getByText(/Question 1 of 3/)).toBeVisible();

  // Answer all three questions with the first option, then read the score.
  for (let i = 0; i < 3; i += 1) {
    await page.getByRole("list").getByRole("button").first().click();
    await page.getByRole("button", { name: /Next question|See my result/ }).click();
  }

  await expect(page.getByRole("heading", { name: /of 3 right/ })).toBeVisible();
  const hearts = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "{}").state.hearts,
    STORE_KEY,
  );
  const score = await page.getByRole("heading", { name: /of 3 right/ }).innerText();
  expect(hearts).toBe(Number(score.split(" ")[0]));
});

test("practice with nothing completed says so", async ({ page }) => {
  await seedNoHearts(page, []);
  await page.goto("/review");
  await expect(page.getByRole("heading", { name: /Nothing to practise yet/ })).toBeVisible();
});

test("the kiwi shop buys a streak freeze for 100 kiwis", async ({ page }) => {
  await page.addInitScript(
    ({ key }: { key: string }) => {
      if (localStorage.getItem(key)) return;
      const state = {
        answers: { stage: "first_job", goal: "first_sip", incomeBand: "25k_50k" },
        isAdult: true,
        onboardedAt: "2026-12-01T09:00:00.000Z",
        kiwis: 120,
        hearts: 5,
        heartsRefillAt: null,
        progress: {},
        mode: "local",
        pending: [],
        leads: {},
      };
      localStorage.setItem(key, JSON.stringify({ state, version: 0 }));
    },
    { key: STORE_KEY },
  );
  await page.goto("/shop");
  await page.getByRole("button", { name: "Streak freeze · 100 kiwis" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Streak freeze added." })).toBeVisible();
  const kiwis = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "{}").state.kiwis,
    STORE_KEY,
  );
  expect(kiwis).toBe(20);
});
