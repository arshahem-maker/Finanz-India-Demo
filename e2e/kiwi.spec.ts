import { test, expect } from "@playwright/test";
test("local topics recover offline, private text stays out of storage, history clears", async ({
  page,
  context,
}) => {
  await page.goto("/in?tab=home");
  await page.getByLabel("Open chat").click();
  const view = page.locator("[data-kiwi]");
  const click = (name: string) => view.getByRole("button", { name, exact: true }).click();
  await view.getByLabel("Question").fill("EUR private detail");
  await click("Send");
  await expect(view.getByRole("log")).toContainText("No conversion");
  await click("History");
  await view.getByLabel("Title", { exact: true }).fill("My review");
  await click("Rename");
  await click("New chat");
  await click("Weekend budget");
  await expect(view.getByRole("log")).toContainText("No permitted records");
  await page.reload();
  await expect(view.getByRole("log")).toContainText("Weekend budget");
  await context.setOffline(true);
  await click("History");
  await view.getByRole("searchbox").fill("review");
  await click("My review");
  await expect(view.getByRole("log")).toContainText("No conversion");
  const read = () => page.evaluate(() => sessionStorage.getItem("finanz-kiwi-v1-in"));
  expect(await read()).not.toContain("private detail");
  await click("History");
  await click("Delete My review");
  await expect(view.getByRole("button", { name: "Delete Weekend budget" })).toBeVisible();
  await click("Clear all");
  expect(JSON.parse((await read())!)).toEqual({ threads: [] });
});
test("simulated call decline, stop and timeout preserve lesson feedback without recording", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/in?tab=path");
  await page.getByRole("button", { name: /Welcome to Finanz/ }).click();
  await page.getByRole("button", { name: "₹1,250" }).click();
  await page.getByLabel("Open chat").click();
  const view = page.locator("[data-kiwi]");
  const click = (name: string) => view.getByRole("button", { name, exact: true }).click();
  await click("Simulated call");
  await click("Decline");
  await expect(view).toContainText("Declined");
  await click("Simulated call");
  await click("Start simulation");
  await click("Stop");
  await click("Simulated call");
  await click("Start simulation");
  await page.clock.fastForward(16000);
  await expect(view).toContainText("Timed out");
  await view.getByLabel("Question").fill("lesson");
  await click("Send");
  await click("Resume lesson");
  await expect(view).toHaveCount(0);
  await expect(page.getByText("Review this")).toBeVisible();
});
test("Italian lab uses active sources, drops disconnected records and keeps no journal", async ({
  page,
}) => {
  await page.goto("/lab/it");
  const control = (name: string) => page.locator('[data-control="' + name + '"]').click();
  const open = () => page.getByRole("button", { name: "Apri telefono" }).click();
  await control("toggle-connected");
  await control("jump-ai");
  await open();
  const view = page.locator("[data-kiwi]");
  await view.getByRole("button", { name: "Quanto ho speso?" }).click();
  await view.locator("summary").click();
  await expect(view.locator("details")).toContainText("Acquisto");
  await page.getByRole("button", { name: "Controlli", exact: true }).click();
  await control("toggle-connected");
  await control("expression-9");
  await open();
  await expect(view.locator('[data-face="9"]')).toBeVisible();
  await expect(view.getByRole("log")).toContainText("Mi mancano dati");
  expect(await page.evaluate(() => sessionStorage.getItem("finanz-kiwi-v1-it"))).toBeNull();
});
