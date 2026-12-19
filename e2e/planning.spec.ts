import { test, expect } from "@playwright/test";
test("mortgage separates payment from cost, supports a missing fee and saves monitoring", async ({
  page,
}) => {
  await page.goto("/it?tab=money&section=loans");
  const view = page.locator("[data-planning]");
  await expect(view).toContainText(/12 rate attuali · 8\.?904/);
  await view.getByLabel("Tasso alternativo %").fill("3");
  await view.getByLabel("Nuova durata in mesi").fill("240");
  await expect(view).toContainText(/Differenza totale · -/);
  await view.getByRole("button", { name: "Costi ignoti" }).click();
  await expect(view).toContainText("Mancano i costi");
  await view.getByRole("button", { name: "Continua a monitorare" }).click();
  const bar = page.getByRole("group", { name: "Sezioni" });
  await bar.getByRole("button", { name: "Rate", exact: true }).click();
  await expect(view).toContainText("610");
  await view.getByRole("button", { name: "Scenario oltre 40%" }).click();
  await expect(view).toContainText("42%");
  await view.getByRole("button", { name: "Reddito mancante" }).click();
  await expect(view).toContainText("Rate / reddito · —");
  await bar.getByRole("button", { name: "Mutui" }).click();
  await expect(view).toContainText("Monitoraggio salvato");
});
test("tax review cannot reuse withdrawn payslip data", async ({ page }) => {
  await page.goto("/in?tab=money&section=connections");
  const view = page.locator("[data-planning]");
  const body = page.locator('[data-tab="money"]');
  const click = (name: string | RegExp) =>
    body.getByRole("button", { name, exact: typeof name === "string" }).click();
  await click(/^Payslip.*Add/);
  await click("Continue");
  await click("Allow sample");
  await click("Confirm import");
  await click("Payslip");
  await expect(view).toContainText("₹35,000");
  await click("Review documents");
  await expect(view).toContainText("Payslip · OK");
  await view.getByLabel("Dependants?").selectOption("yes");
  await expect(view).toContainText("Dependant documents");
  await click("Manage sample permissions");
  await click(/^Payslip.*Ready/);
  await click("Disconnect");
  await click("Payslip");
  await expect(view).not.toContainText("₹35,000");
  await click("Taxes");
  await expect(view).toContainText("Payslip · —");
  await expect(view).toContainText("Eligibility unknown");
});
test("730 period, checklist and incomplete retirement scenario", async ({ page }) => {
  await page.goto("/it?tab=money&section=tax");
  const view = page.locator("[data-planning]");
  await expect(view).toContainText("Fuori periodo demo");
  await view.getByRole("button", { name: "Simula settembre" }).click();
  await expect(view).toContainText("Verifica dimostrativa");
  await view.getByRole("button", { name: /Certificazione Unica/ }).click();
  await view.getByRole("button", { name: "B · Importi" }).click();
  await expect(view).toContainText("Voci da verificare · 1");
  await page
    .getByRole("group", { name: "Sezioni" })
    .getByRole("button", { name: "Pensione" })
    .click();
  await view.getByLabel("Versamento annuo").fill("0");
  await expect(view).toContainText("Intervallo ipotetico");
  await view.getByLabel("Scenario").selectOption("partial");
  await expect(view).not.toContainText("Intervallo ipotetico");
});
