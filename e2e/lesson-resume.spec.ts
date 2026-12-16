import { expect, test } from "@playwright/test";

const intoQuiz = async (page: import("@playwright/test").Page) => {
  await page.goto("/lesson/sip-habit-not-hype");
  for (let card = 0; card < 4; card++) await page.getByRole("button", { name: "Continue" }).click();
};

test("leaving an answered quiz keeps the answer and the lost heart, with no second first try", async ({ page }) => {
  await intoQuiz(page);
  await page.getByRole("button", { name: /They are automatically sold/ }).click();
  await expect(page.getByLabel("4 hearts left")).toBeVisible();

  await page.getByRole("button", { name: "Leave the lesson" }).click();
  await expect(page.getByText("Your place is saved on this device.", { exact: false })).toBeVisible();
  await page.getByRole("link", { name: "Leave" }).click();
  await page.goto("/lesson/sip-habit-not-hype");

  await expect(page.getByText(/The right answer is highlighted above/)).toBeVisible();
  await expect(page.getByLabel("4 hearts left")).toBeVisible();
});
