import { expect, test } from "@playwright/test";

// Setup shortcut: start from a stored onboarded learner, as in shell.spec.ts.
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

// After many route changes, nothing from an earlier page may still hold the screen: no scroll lock, no open dialog,
// and only one tab bar. Each step runs a real tab press, so the checks see what a learner would.
test("repeated tab changes leave no scroll lock, no open dialog and no duplicate tab bar", async ({
  page,
}) => {
  await page.goto("/home");
  const tabs = ["Academy", "Finanz AI", "News", "Shop", "Home"];
  for (let round = 0; round < 3; round += 1) {
    for (const name of tabs) {
      await page.getByRole("link", { name, exact: true }).click();
      await expect(page.locator('nav[aria-label="Main"] [aria-current="page"]')).toHaveAttribute(
        "aria-label",
        name,
      );
    }
  }

  const state = await page.evaluate(() => ({
    bodyOverflow: getComputedStyle(document.body).overflow,
    htmlOverflow: getComputedStyle(document.documentElement).overflow,
    openDialogs: document.querySelectorAll(
      '[role="dialog"][open], dialog[open], [aria-modal="true"]',
    ).length,
    tabBars: document.querySelectorAll('nav[aria-label="Main"]').length,
  }));
  expect(state.bodyOverflow).not.toBe("hidden");
  expect(state.htmlOverflow).not.toBe("hidden");
  expect(state.openDialogs).toBe(0);
  expect(state.tabBars).toBe(1);
});
