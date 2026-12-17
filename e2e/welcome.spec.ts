import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("guest reaches a worked answer in two taps, with no identity or storage required", async ({
  page,
}) => {
  await page.goto("/in");
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  await btn("Make my salary last").click();
  await btn("₹24,000").click();
  await expect(page.getByRole("status")).toContainText("₹20,000");
  await btn("₹15,000").click();
  await expect(page.getByRole("status")).toContainText("Correct!");
  const axe = await new AxeBuilder({ page }).analyze();
  expect(
    axe.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")).map((v) => v.id),
  ).toEqual([]);
  await btn("Back").click();
  for (const [name, choice] of [
    ["Understand my first SIP", "I paid in ₹3,000"],
    ["Check a suspicious message", "Stop and check independently"],
    ["Get a handle on repayments", "25%"],
  ]) {
    await btn(name).click();
    await btn(choice).click();
    await expect(page.getByRole("status")).toContainText("Correct!");
    await btn("Back").click();
  }
  await btn("Skip").click();
  await btn("My space").click();
  await btn("Return to starter exercises").click();
  await expect(btn("Rename assistant")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("finanz-sample-v1-in"))).toBeNull();
});
test("nickname is not the learner, resume only by choice and erase", async ({ page }) => {
  await page.goto("/it");
  const name = page.getByLabel("Nome dell’assistente", { exact: true });
  await expect(page.getByText(/Ciao Alessandro/)).toBeVisible();
  await name.fill("a".repeat(50));
  await name.press("Enter");
  await expect(page.getByText(/Usa fino/)).toBeVisible();
  await name.fill("L'été!");
  await name.press("Enter");
  await page.getByRole("checkbox").check();
  await page.getByText("Gestire le rate").click();
  await page.reload();
  await expect(page.getByText("L'été!")).toBeVisible();
  await expect(page.getByText(/Paghi due rate/)).toBeVisible();
  expect(page.url()).not.toContain("été");
  await page.getByRole("checkbox").uncheck();
  await page.reload();
  await page.getByRole("button", { name: "Zeno" }).click();
  await expect(page.getByText("Zeno")).toBeVisible();
  await page.getByLabel("Indietro").click();
  await expect(page.getByText(/Ciao Alessandro/)).toBeVisible();
});
test("workbench replay discards fictional choices", async ({ page }) => {
  await page.goto("/lab/it");
  for (const key of ["run-first", "run-replay", "jump-onboarding"]) {
    await page.locator('[data-control="' + key + '"]').click();
    await page.getByRole("button", { name: "Apri telefono" }).click();
    await page.getByRole("button", { name: "Fin", exact: true }).click();
    await expect(page.getByText(/Da quale problema/)).toBeVisible();
    await page.getByRole("button", { name: "Controlli", exact: true }).click();
  }
  expect(await page.evaluate(() => localStorage.getItem("finanz-sample-v1-it"))).toBeNull();
});
