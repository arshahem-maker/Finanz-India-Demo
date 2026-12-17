import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function start(page: Page) {
  await page.goto("/lab/in");
  await page.locator('[data-control="lessons-1"]').click();
  await page.locator('[data-control="jump-radar"]').click();
  await page.getByRole("button", { name: "Open phone" }).click();
  const view = page.locator("[data-scope]");
  await expect(view).toBeVisible();
  return {
    view,
    button: (name: string | RegExp) =>
      view.getByRole("button", { name, exact: typeof name === "string" }),
  };
}
test("a household can decline, approve bills and leave without affecting private examples", async ({
  page,
}) => {
  const { view, button } = await start(page);
  await button(/^Connections.*0/).click();
  await button(/^Bills.*Add/).click();
  await button("Continue").click();
  await button("Allow sample").click();
  await button("Confirm import").click();
  await expect(button(/^Bills.*Ready/)).toBeVisible();
  await button("Back").click();
  await expect(view.getByText("₹3,000", { exact: true })).toBeVisible();
  await button("Family").click();
  await button(/^Sharing/).click();
  for (const action of ["Decline", "Accept bills only"]) {
    await button("Preview invite").click();
    await button("Simulate invite").click();
    await expect(view.getByText("Nothing shared")).toBeVisible();
    await button(action).click();
  }
  await button("Back").click();
  await expect(view.getByText("₹3,000", { exact: true })).toBeVisible();
  await button(/^Sharing/).click();
  await button(/Bills.*Revoke/).click();
  await expect(view.getByText("Nothing shared")).toBeVisible();
  await button("Leave").click();
  await button("Back").click();
  await expect(view.getByText("₹0", { exact: true })).toBeVisible();
  await button("Just me").click();
  await expect(view.getByText("₹3,000", { exact: true })).toBeVisible();
  await button(/year/).click();
  await expect(view.getByText(/× 12 = ₹3,000/)).toBeVisible();
  await button("Dismiss and monitor").click();
  await expect(view.getByText(/Total · ₹0/)).toBeVisible();
});
test("setup requires an area and pause all is reversible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { view, button } = await start(page);
  const report = await new AxeBuilder({ page }).include("[data-scope]").analyze();
  expect(
    report.violations
      .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
      .map((v) => v.id),
  ).toEqual([]);
  await button("Replay introduction").click();
  await button("Continue").click();
  await button("Previous").click();
  await button("Skip intro").click();
  await button("Rent").click();
  await button("No").click();
  await expect(button(/^Motor cover/)).toBeDisabled();
  await expect(button(/^Home loan/)).toBeDisabled();
  for (const name of ["Bills", "Money owed", "Investing", "Account spending"])
    await button(new RegExp("^" + name)).click();
  await expect(button(/Activate · 0/)).toBeDisabled();
  await button(/^Bills/).click();
  await button(/Activate · 1/).click();
  await button(/^All areas/).click();
  await button("Pause all").click();
  await button("Back").click();
  await expect(view.getByText(/Radar paused/)).toBeVisible();
  await button("All areas").click();
  await button(/^Bills/).click();
  await button("Back").click();
  await button("Passport").click();
  await expect(view.getByText(/Missing Bill/)).toBeVisible();
});
