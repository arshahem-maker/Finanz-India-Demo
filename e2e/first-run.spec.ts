import { expect, test } from "@playwright/test";

// A first run from an empty browser: no stored record is seeded, so this is the real first-launch path.
test("a newcomer reaches a sample lesson in two taps from the start, without typing or connecting anything", async ({
  page,
}) => {
  await page.goto("/start");
  await page.getByRole("button", { name: "Show me a sample lesson first" }).click();
  await expect(page).toHaveURL(/\/lesson\/welcome-to-finanz$/);
  await expect(page.getByRole("heading").first()).toBeVisible();
});

test("the sample option does not ask for age or any personal detail first", async ({ page }) => {
  await page.goto("/start");
  await expect(page.getByText("I'm 18 or older")).toHaveCount(0);
  await expect(page.locator("input")).toHaveCount(0);
});
