import { test, expect, type Page } from "@playwright/test";
async function open(page: Page, market: string) {
  await page.goto("/lab/" + market);
  const button = (key: string) => page.locator('[data-control="' + key + '"]');
  await button("toggle-connected").click();
  await button("jump-money").click();
  await page
    .getByRole("button", { name: market === "it" ? "Apri telefono" : "Open phone" })
    .click();
  const view = page.locator('[data-tab="money"]');
  return {
    view,
    click: (name: string | RegExp) =>
      view.getByRole("button", { name, exact: typeof name === "string" }).click(),
  };
}
test("Italian sample reconciles, projects and loses disconnected assets", async ({ page }) => {
  const { view, click } = await open(page, "it");
  await click("Portafoglio");
  await expect(view.getByText(/^16\.659,71\s*€$/)).toBeVisible();
  await click(/Valore di mercato/);
  await view.getByLabel("Versamento mensile").fill("100");
  await expect(view.getByText(/^52\.659,71\s*€$/).first()).toBeVisible();
  await view.getByLabel(/Tasso nominale/).fill("3");
  await expect(view.locator("tbody tr")).toHaveCount(30);
  await expect(view.locator("tbody tr").last().locator("td").last()).not.toContainText("52.659,71");
  await click("Collegamenti");
  await click(/^Broker.*Pronto/);
  await click("Scollega");
  await click("Portafoglio");
  await expect(view.getByText(/^10\.359,71\s*€$/)).toBeVisible();
});
test("manual expenses, undo, correction, search and one dry run per day", async ({ page }) => {
  const { view, click } = await open(page, "in");
  await click("Wallet");
  await view.getByLabel("Description").fill("Sample ride");
  await view.getByLabel("Amount", { exact: true }).fill("75.50");
  await click("Add expense");
  await view.getByLabel("Merchant search").fill("ride");
  await click(/Sample ride/);
  await view.getByLabel("Correct amount").fill("80");
  await click("Apply correction");
  await expect(view.getByText("₹80", { exact: true })).toBeVisible();
  await click("Undo last expense");
  await expect(view.getByText("No matching records")).toBeVisible();
  await click("Autopilot");
  await view.getByLabel("Buffer").fill("500");
  await click("Preview plan");
  await click("Confirm plan");
  await click("Pause");
  const run = view.getByRole("button", { name: "Dry run today" });
  await expect(run).toBeDisabled();
  await click("Resume");
  await run.click();
  await expect(run).toBeDisabled();
  await click("Budget");
  await page.goBack();
  await expect(run).toBeDisabled();
  expect(new URL(page.url()).searchParams.get("section")).toBe("autopilot");
});
test("empty wallet has no balance and remembers its selected section", async ({ page }) => {
  await page.goto("/in?tab=money&section=wallet");
  await expect(page.getByText(/Liquid balance · —/)).toBeVisible();
  await page.getByRole("navigation").getByLabel("Home").click();
  await page.getByRole("navigation").getByLabel("My money").click();
  await expect(page.getByRole("button", { name: "Wallet", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.reload();
  await expect(page.getByText(/Liquid balance · —/)).toBeVisible();
});
