import { expect, test } from "@playwright/test";

// Journey step 3: the showcase lesson. A wrong quiz answer costs one heart, and the right answer is revealed.
test("a wrong quiz answer costs one heart and reveals the right one", async ({ page }) => {
  await page.goto("/lesson/sip-habit-not-hype");

  await expect(page.getByRole("heading", { name: /READY/ })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click(); // intro
  await page.getByRole("button", { name: "Continue" }).click(); // what you'll learn
  await page.getByRole("button", { name: "Continue" }).click(); // concept: what's a SIP
  await page.getByRole("button", { name: "Continue" }).click(); // slider

  await expect(page.getByRole("heading", { name: /markets fall/i })).toBeVisible();
  await expect(page.getByLabel("5 hearts left")).toBeVisible();

  await page.getByRole("button", { name: /They are automatically sold/ }).click();

  await expect(page.getByLabel("4 hearts left")).toBeVisible();
  await expect(page.getByText(/Pausing stops future instalments/)).toBeVisible();
  await expect(page.getByText(/The right answer is highlighted above/)).toBeVisible();
});
