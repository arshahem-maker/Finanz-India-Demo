import { test, expect, type Page } from "@playwright/test";
function desk(page: Page) {
  const view = page.locator("[data-protection]");
  const click = (name: string) => view.getByRole("button", { name, exact: true }).click();
  return { view, click };
}
test("Italian electricity, fee reversal, verified source and shared decision", async ({ page }) => {
  await page.goto("/it?tab=money&section=bills");
  const { view, click } = desk(page);
  await click("Carica bolletta demo");
  await view.getByLabel("Dal", { exact: true }).fill("2026-12-16");
  await click("Conferma esempio");
  await expect(view.getByRole("alert")).toBeVisible();
  await view.getByLabel("Dal", { exact: true }).fill("2026-11-16");
  await click("Conferma esempio");
  await click("Carica bolletta demo");
  await expect(view.getByRole("status")).toContainText("Documento già presente");
  await click("Collega al Radar");
  await click("Confronta");
  const diff = view.locator("[data-difference]");
  await expect(diff).toContainText("80,30");
  await view.getByLabel("Costo iniziale €").fill("100");
  await expect(diff).toContainText("Costo maggiore");
  await view.getByLabel("Offerta simulata").selectOption("3");
  await expect(view.getByText("Manca il prezzo unitario.")).toBeVisible();
  await expect(view.getByRole("button", { name: "Salva confronto" })).toBeDisabled();
  await view.getByLabel("Offerta simulata").selectOption("0");
  await view.getByLabel("Costo iniziale €").fill("0");
  await click("Salva confronto");
  const nav = page.getByRole("navigation");
  for (const name of ["Home", "Radar"]) {
    await nav.getByLabel(name).click();
    await expect(page.locator("[data-linked]")).toContainText("80,30");
  }
  await page.getByLabel("Apri chat").click();
  const chat = page.locator("[data-kiwi]");
  await chat.getByLabel("Domanda").fill("bolletta");
  await chat.getByLabel("Invia").click();
  await expect(chat.getByRole("log")).toContainText("80,30");
  await chat.getByLabel("Chiudi chat").click();
  await page.locator("[data-linked] button").click();
  await click("Rimuovi documento");
  await nav.getByLabel("Home").click();
  await expect(page.locator("[data-linked]")).toHaveCount(0);
  await page.getByLabel("Apri chat").click();
  await expect(chat.getByRole("log")).toContainText("Mi mancano dati");
  await expect(chat.getByRole("log")).not.toContainText("80,30");
});
test("motor cover checks, incomparable terms and simulated callback cancellation", async ({
  page,
}) => {
  const writes: string[] = [];
  page.on("request", (r) => {
    if (r.method() !== "GET") writes.push(r.method());
  });
  await page.goto("/in?tab=money&section=insurance");
  const { view, click } = desk(page);
  await click("Protection check-up");
  await expect(view.getByText(/Coverage unknown/)).toHaveCount(4);
  await click("Upload sample policy");
  await click("Confirm sample");
  await expect(view).toContainText("88 days");
  await click("Link to Radar");
  await click("Renewal reminder");
  await click("Compare");
  await view.getByLabel("Sample offer").selectOption("2");
  await expect(view).toContainText("Coverage not comparable");
  await expect(view.locator("[data-difference]")).toHaveCount(0);
  await click("Sample expert callback");
  await click("Back");
  await click("Sample expert callback");
  await click("Confirm simulation");
  await click("Cancel callback");
  await expect(view.getByRole("status")).toContainText("Cancelled");
  await click("Remove document");
  await expect(view).toContainText("0/4");
  await view.getByText(/Receipts/).click();
  await expect(view).toContainText("Motor · Cancelled");
  expect(writes).toEqual([]);
});
test("edit usage, change products and decline without carrying over the previous comparison", async ({
  page,
}) => {
  await page.goto("/in?tab=money&section=bills");
  const { view, click } = desk(page);
  await click("Gas");
  await click("Upload sample bill");
  await click("Confirm sample");
  await click("Compare");
  await click("Save comparison");
  await click("Edit");
  await view.getByLabel(/Usage/).fill("90");
  await click("Confirm sample");
  await expect(view).not.toContainText("Potential");
  await click("Compare");
  await click("Decline");
  await click("Phone");
  await expect(view).not.toContainText("90 m³");
  await click("Gas · 1");
  await expect(view).toContainText("Declined");
});
