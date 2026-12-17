import { test, expect } from "@playwright/test";
import { catalog } from "../src/lib/lab/catalog";
test("all recommendation variants open their own detail and a working action", async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto("/lab/in");
  await page.getByRole("button", { name: "Recommendation bank", exact: true }).click();
  const bank = page.getByRole("region", { name: "Recommendation bank" });
  const tried = new Set<number>();
  for (const card of catalog) {
    await bank.getByRole("button", { name: card.id + " · " + card.in, exact: true }).click();
    await bank.getByRole("button", { name: "Detail", exact: true }).click();
    const phone = page.locator('[data-advice="' + card.id + '"]');
    await expect(phone.getByRole("heading", { name: card.in, exact: true })).toBeVisible();
    if (!tried.has(card.kind)) {
      tried.add(card.kind);
      if (card.kind === 4) await phone.getByRole("button", { name: "Simulate post" }).click();
      else if (card.kind === 3)
        await phone.getByRole("button", { name: "An early sale can cause a loss" }).click();
      else for (const box of await phone.getByRole("checkbox").all()) await box.check();
      await phone.getByRole("button", { name: "Finish review" }).click();
      await expect(bank.getByRole("status")).toContainText("Review complete");
    } else await phone.getByRole("button", { name: "Dismiss and monitor" }).click();
    await expect(phone).toHaveCount(0);
  }
  expect(tried.size).toBe(5);
});
test("threshold, stale data and deduplication protect the queue", async ({ page }) => {
  await page.goto("/lab/it");
  await page.getByRole("button", { name: "Banco consigli", exact: true }).click();
  const bank = page.getByRole("region", { name: "Banco consigli" });
  const hit = (name: string) => bank.getByRole("button", { name, exact: true }).click();
  await hit("Sotto 30 €");
  await hit("Simula notifica");
  await expect(bank.getByRole("status")).toContainText("sotto soglia");
  await hit("Sotto 30 €");
  await hit("Scaduto");
  await hit("Mostra in home");
  await expect(bank.getByRole("status")).toContainText("scaduto");
  await hit("Scaduto");
  await hit("Accoda");
  await hit("Accoda");
  await expect(bank.getByRole("button", { name: "Apri mazzo · 1" })).toBeEnabled();
  await hit("Area attiva");
  await expect(bank.getByRole("button", { name: "Apri mazzo · 0" })).toBeDisabled();
  await hit("Area attiva");
  await hit("Apri mazzo · 1");
  await page.getByRole("button", { name: "Apri telefono", exact: true }).click();
  const card = page.locator('[data-advice="B1"]');
  await expect(card).toContainText("140 €");
  await card.getByRole("button", { name: "Apri dettaglio" }).click();
  await expect(card.getByText(/Pareggio/)).toBeVisible();
});
