import { expect, test, type Page } from "@playwright/test";

// The tab shell: reachable by keyboard, its active state follows the route and survives a reload, and each tab
// moves the user to its own page. These run on the local build, with no stored record.
const tabs = ["Home", "Academy", "Finanz AI", "News", "Shop"];

// Setup shortcut: a fresh desktop visitor sees the public landing page at /home, not the app. These checks are about
// the app shell, so they start from a stored onboarded learner, as the other browser specs do.
const onboarded = () => {
  if (localStorage.getItem("finanz-india-v1")) return;
  localStorage.setItem(
    "finanz-india-v1",
    JSON.stringify({
      state: {
        answers: { stage: "first_job", goal: "first_sip" },
        isAdult: true,
        onboardedAt: "2026-12-01T09:00:00.000Z",
      },
      version: 1,
    }),
  );
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(onboarded);
});

const current = (page: Page) =>
  page.locator('nav[aria-label="Main"] [aria-current="page"]').getAttribute("aria-label");

test("all five tabs are reachable by keyboard, in order", async ({ page }) => {
  await page.goto("/home");
  await page.getByRole("link", { name: "Home", exact: true }).focus();
  const reached = [await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))];
  for (let step = 1; step < tabs.length; step += 1) {
    await page.keyboard.press("Tab");
    reached.push(await page.evaluate(() => document.activeElement?.getAttribute("aria-label")));
  }
  expect(reached).toEqual(tabs);
});

test("the active tab follows the route and survives a reload", async ({ page }) => {
  await page.goto("/academy");
  expect(await current(page)).toBe("Academy");
  await page.reload();
  expect(await current(page)).toBe("Academy");
});

test("each tab opens its own page and marks itself as current", async ({ page }) => {
  await page.goto("/home");
  await page.getByRole("link", { name: "Shop", exact: true }).click();
  await expect(page).toHaveURL(/\/shop$/);
  expect(await current(page)).toBe("Shop");
  await page.getByRole("link", { name: "News", exact: true }).click();
  await expect(page).toHaveURL(/\/news$/);
  expect(await current(page)).toBe("News");
});
