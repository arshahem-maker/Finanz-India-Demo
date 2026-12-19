import { test, expect, type Page } from "@playwright/test";
async function portfolio(page: Page, control: string) {
  await page.goto("/lab/it");
  await page.locator('[data-control="' + control + '"]').click();
  await page.locator('[data-control="jump-invest"]').click();
  await page.getByRole("button", { name: "Apri telefono" }).click();
  return page.locator("[data-invest]");
}
test("US paper only, cancellation, fees and refund with no writes", async ({ page }) => {
  const writes: string[] = [];
  page.on("request", (r) => {
    if (r.method() !== "GET") writes.push(r.method());
  });
  const v = await portfolio(page, "region-3");
  const click = (name: RegExp) => v.getByRole("button", { name }).first().click();
  for (const cancel of [true, false]) {
    await click(/Radar di mercato/);
    await click(/Simula acquisto/);
    await v.getByLabel("Importo USD").fill("1000");
    await click(/Anteprima/);
    await expect(v).toContainText("Liquidità insufficiente");
    await v.getByLabel("Importo USD").fill("88");
    await click(/Anteprima/);
    await expect(v).toContainText("911,50");
    if (cancel) {
      await click(/Annulla/);
      await expect(v).toContainText("1.000,00");
    } else await click(/Conferma simulazione/);
  }
  await expect(v).toContainText("#1");
  await click(/Storna simulazione/);
  await expect(v).toContainText("1.000,00");
  await expect(v).toContainText("Storno");
  await click(/Indietro/);
  await expect(v).toContainText("Nessuna posizione");
  expect(writes).toEqual([]);
});
test("India manual holding, watch, story and removal", async ({ page }) => {
  await page.goto("/in?tab=money&section=invest");
  const v = page.locator("[data-invest]");
  const click = (name: string | RegExp) =>
    v
      .getByRole("button", { name, exact: typeof name === "string" })
      .first()
      .click();
  await click("Add investments");
  await click("Enter manually");
  await v.getByLabel("Units").fill("2");
  await v.getByLabel(/Total cost/).fill("1500");
  await click("Save holding");
  await click("1M");
  await expect(v).toContainText("1,760.00");
  await click(/Market Radar/);
  await expect(v).toHaveText(/AI hardware/);
  await expect(v.getByRole("button", { name: /paper order/i })).toHaveCount(0);
  await click("Follow");
  await click("Back");
  await click(/Aster.*12%/);
  await click("Next");
  await expect(v).toContainText("240.00");
  await click("Back");
  await click(/Aster.*Manual/);
  await expect(v).toContainText("260.00");
  await click("Remove holding");
  await expect(v).toContainText("No holdings");
  await expect(v).toContainText("1/6");
});
test("read-only broker has no invented price path", async ({ page }) => {
  const v = await portfolio(page, "toggle-connected");
  await expect(v).toContainText("6.300,00");
  await expect(v).toContainText("Storico non disponibile");
  await v
    .getByRole("button", { name: /Broker · sola lettura/ })
    .first()
    .click();
  await expect(v).toContainText("Gestisci collegamenti");
  await expect(v).not.toContainText("Rimuovi posizione");
});
test("LATAM watch stays separate and old US quotes lock previews", async ({ page }) => {
  const v = await portfolio(page, "region-2");
  await expect(v).toContainText("BRL");
  const radar = () => v.getByRole("button", { name: /Radar di mercato/ }).click();
  await radar();
  await v.getByRole("button", { name: "Segui", exact: true }).first().click();
  await expect(v.getByRole("button", { name: "Simula acquisto" })).toHaveCount(0);
  await page.getByRole("button", { name: "Controlli", exact: true }).click();
  for (const key of ["region-3", "run-month", "jump-invest"])
    await page.locator('[data-control="' + key + '"]').click();
  await page.getByRole("button", { name: "Apri telefono" }).click();
  await expect(v).toContainText("USD");
  await expect(v).toContainText("0/6");
  await expect(v).toContainText("Prezzo scaduto");
  await radar();
  await expect(v.getByRole("button", { name: "Simula acquisto" }).first()).toBeDisabled();
});
