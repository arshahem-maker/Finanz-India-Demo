import { expect, test } from "@playwright/test";
test("J02 versions, calendar, reset and independent ordinary user", async ({ page, context }) => {
  await page.goto("/lab/it");
  const control = (name: string) => page.locator('[data-control="' + name + '"]');
  await expect(control("version-0")).toHaveAttribute("aria-pressed", "true");
  await control("version-1").click();
  await control("lessons-1").click();
  await control("run-month").click();
  await expect(page.locator("output")).toContainText("2027-01-16");
  await control("version-0").click();
  await expect(control("lessons-1")).toHaveAttribute("aria-pressed", "true");
  await control("jump-radar").click();
  await page.getByRole("button", { name: "Apri telefono" }).click();
  await expect(page.getByText("Radar acceso", { exact: true }).last()).toBeVisible();
  const ordinary = await context.newPage();
  await ordinary.goto("/it?tab=radar");
  await expect(ordinary.getByText("Attiva il Radar")).toBeVisible();
  await ordinary.close();
  await page.getByRole("button", { name: "Controlli", exact: true }).click();
  await page.getByRole("link", { name: "Reset to defaults" }).click();
  await expect(control("lessons-0")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("output")).toContainText("2026-12-16");
  await expect(page.locator("[data-phone]")).toHaveCount(1);
});
test("the workbench enumerates and exercises every experiment control", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("/lab/in");
  const controls = page.locator("[data-control]");
  const ids = await controls.evaluateAll((ns) => ns.map((n) => n.getAttribute("data-control")!));
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.length).toBeGreaterThan(90);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const id of ids) {
    const control = page.locator('[data-control="' + id + '"]');
    const before = await control.getAttribute("aria-pressed");
    await control.click();
    const key =
      id.startsWith("jump-") || id.startsWith("run-") || id.startsWith("toggle-")
        ? id.split("-")[1]
        : id.split("-")[0];
    await expect(page.locator("[data-event]"), id).toHaveAttribute("data-event", key);
    if ((await control.getAttribute("aria-pressed")) !== null)
      await expect(control, id).toHaveAttribute(
        "aria-pressed",
        id.startsWith("toggle-") ? String(before === "false") : "true",
      );
  }
  expect(errors).toEqual([]);
});
test("filters and conflicts keep the sample disconnected", async ({ page }) => {
  await page.goto("/lab/in?preset=it-complete");
  await expect(page.locator("#controls [role=alert]")).toBeVisible();
  await page.getByRole("link", { name: "Reset to defaults" }).click();
  await page.getByRole("searchbox").fill("LATAM");
  await page.getByRole("button", { name: /LATAM/ }).click();
  await page.getByRole("searchbox").fill("Mail");
  await page.locator('[data-control="toggle-mail"]').click();
  await expect(page.locator("#controls [role=alert]")).toContainText("LATAM");
  await expect(page.locator('[data-control="toggle-mail"]')).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});
test("bank filters all 38 samples and opens the selected example", async ({ page }) => {
  await page.goto("/lab/it");
  await page.getByRole("button", { name: "Banco consigli" }).click();
  await expect(page.getByText("Catalogo · 38 / 38")).toBeVisible();
  await page.getByRole("button", { name: "Riscuoti 5" }).click();
  await expect(page.getByText("Catalogo · 5 / 38")).toBeVisible();
  await page.getByRole("button", { name: /^N2 ·/ }).click();
  await page.getByRole("button", { name: "Mostra in home" }).click();
  await page.getByRole("button", { name: "Apri telefono" }).click();
  await expect(page.locator("[data-phone]").getByText("Volo cancellato")).toBeVisible();
});
