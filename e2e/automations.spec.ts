import { test, expect, type Page } from "@playwright/test";
function space(page: Page) {
  const view = page.locator("[data-space]");
  const click = (name: string | RegExp) =>
    view.getByRole("button", { name, exact: typeof name === "string" }).click();
  return { view, click };
}
test("activate, run twice, read across channels, pause, undo, revoke without a network write", async ({
  page,
}) => {
  const external: string[] = [];
  page.on("request", (r) => {
    if (r.method() !== "GET" || new URL(r.url()).pathname.startsWith("/api/"))
      external.push(r.method());
  });
  await page.goto("/in?tab=space");
  const { view, click } = space(page);
  await click(/^Messages/);
  await click("Allow simulation");
  await click("Automations");
  await click("Market");
  await expect(view).toContainText("3 / 15");
  await click("Deposit rate change");
  await click("Test run");
  await expect(view.getByRole("status")).toContainText("Dry run only");
  await click("Activate");
  await click("Run now");
  await expect(view.getByRole("status")).toContainText("Sample alert");
  await click("Run now");
  await expect(view.getByRole("status")).toContainText("Already delivered");
  await click("Messages");
  await click("Lock screen");
  await expect(view.getByRole("button", { name: /^New/ })).toHaveCount(1);
  await click(/^New/);
  await click("Back");
  await click("WhatsApp");
  await click(/^Read/);
  await click("Pause");
  await click("Run now");
  await expect(view.getByRole("status")).toContainText("Paused");
  await click("Delete");
  await click("Undo delete");
  await page.reload();
  await click(/^Messages/);
  await click("Mute");
  await click("Revoke");
  await expect(view).toContainText("No alerts");
  expect(external).toEqual([]);
});
test("local preferences, safe text rules, threshold changes and persisted goals", async ({
  page,
}) => {
  await page.goto("/it?tab=space");
  const { view, click } = space(page);
  await click("Preferenze");
  await view.getByLabel("Frequenza").selectOption("0");
  await click("Salva preferenze");
  await expect(view.getByRole("status")).toContainText("Preferenze salvate");
  await click("Indietro");
  await click("Automazioni");
  await view.getByText("Crea con una frase").click();
  const input = view.getByLabel("Regola", { exact: true });
  await input.fill("Quando arriva lo stipendio allora paga");
  await click("Prepara");
  await expect(view.getByRole("status")).toContainText("Scegli un titolo");
  await input.fill("Quando Cashback maggiore allora avvisami");
  await click("Prepara");
  await click("Prova");
  await expect(view.getByRole("status")).toContainText("Frequenza limitata");
  await view.getByRole("spinbutton").fill("3");
  await click("Salva regola");
  await expect(view).toContainText("Condizione assente");
  await click("Indietro");
  await click("Indietro");
  await click("Obiettivi");
  await view.getByRole("spinbutton").fill("500");
  await click("Salva");
  await page.reload();
  await click("Obiettivi");
  await expect(view.getByRole("spinbutton")).toHaveValue("500");
});
test("lab clock evaluates Monday once and hides the result after disconnection", async ({
  page,
}) => {
  await page.goto("/lab/in");
  const control = (key: string) => page.locator('[data-control="' + key + '"]').click();
  const show = () => page.getByRole("button", { name: "Open phone" }).click();
  const controls = () => page.getByRole("button", { name: "Show controls", exact: true }).click();
  const { view, click } = space(page);
  await control("toggle-connected");
  await control("jump-whatsapp");
  await show();
  await click("Allow simulation");
  await click("Automations");
  await click("Monday morning");
  await click("Activate");
  await controls();
  await control("run-month");
  await control("jump-whatsapp");
  await show();
  await expect(view.getByRole("button", { name: /^New/ })).toContainText("2027-01-11");
  await controls();
  await control("toggle-connected");
  await control("jump-whatsapp");
  await show();
  await expect(view).toContainText("No alerts");
  expect(await page.evaluate(() => sessionStorage.getItem("finanz-rules-v1-in"))).toBeNull();
});
test("Kiwi opens templates without activating a rule", async ({ page }) => {
  await page.goto("/in?tab=home&kiwi=1");
  const chat = page.locator("[data-kiwi]");
  await chat.getByLabel("Question").fill("automation");
  await chat.getByRole("button", { name: "Send" }).click();
  await chat.getByRole("button", { name: "Automations" }).click();
  const { view, click } = space(page);
  await expect(view).toContainText("15 / 15");
  await click("Active");
  await expect(view).toContainText("0 / 15");
});
