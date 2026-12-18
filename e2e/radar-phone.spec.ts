import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("one phone, URL selection, scroll and a single back action per sheet", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/it?tab=home");
  const nav = page.getByRole("navigation");
  const body = page.locator("[data-tab]");
  await expect(nav.getByRole("button")).toHaveCount(5);
  await body.evaluate((el) => (el.scrollTop = 320));
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBe(320);
  await nav.getByLabel("Percorso").click();
  await page.getByRole("button", { name: /Azioni/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(nav.getByLabel("Percorso")).toHaveAttribute("aria-current", "page");
  await nav.getByLabel("Home").click();
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBe(320);
  await nav.getByLabel("Il mio spazio").click();
  await page.getByRole("button", { name: /B · Tips/ }).click();
  await nav.getByLabel("Smart Tips").click();
  await page.reload();
  await expect(nav.getByLabel("Smart Tips")).toHaveAttribute("aria-current", "page");
  await page.getByRole("button", { name: "Salva per dopo" }).click();
  await nav.getByLabel("Il mio spazio").click();
  await expect(page.getByRole("button", { name: "Rimuovi dai salvati" })).toBeVisible();
  for (let i = 0; i < 3; i++) {
    await page.getByRole("button", { name: "I tuoi risultati" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "I tuoi risultati" })).toBeFocused();
  }
  await expect(page.locator("[data-phone]")).toHaveCount(1);
  expect(errors).toEqual([]);
});
test("market examples, keyboard, deep links and accessible navigation", async ({ page }) => {
  await page.goto("/in?tab=money&detail=stats");
  await page.getByRole("button", { name: "Close" }).press("Enter");
  // The balance is already rendered beneath the native modal while the route updates.
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).not.toHaveURL(/detail=stats/);
  await expect(page.getByText("₹15,000")).toBeVisible();
  await page.getByRole("navigation").getByLabel("Radar").press("Enter");
  await expect(page.getByText("Unlock Radar")).toBeVisible();
  const a = await new AxeBuilder({ page }).analyze();
  expect(
    a.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")).map((v) => v.id),
  ).toEqual([]);
  await page.goto("/it?tab=tips");
  await expect(page.locator("[data-tab=home]")).toBeVisible();
});
test("phone and controls fit both variants through rotation and reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const nav of ["a", "b"]) {
    await page.goto("/in?tab=home&nav=" + nav);
    const phone = page.locator("[data-phone]");
    await expect(phone).toBeVisible();
    for (const [width, height] of [
      [320, 568],
      [360, 740],
      [390, 844],
      [430, 932],
      [740, 360],
      [768, 1024],
      [1280, 720],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height });
      await expect
        .poll(
          () =>
            phone.evaluate((el) => {
              const r = el.getBoundingClientRect();
              const items = [...el.querySelectorAll("nav button")].map((b) =>
                b.getBoundingClientRect(),
              );
              return (
                r.x >= -1 &&
                r.y >= -1 &&
                r.right <= innerWidth + 1 &&
                r.bottom <= innerHeight + 1 &&
                el.scrollWidth === el.clientWidth &&
                items.every(
                  (b, i) =>
                    b.x >= 0 &&
                    b.right <= innerWidth &&
                    b.bottom <= innerHeight &&
                    (!i || b.left >= items[i - 1].right - 0.1),
                )
              );
            }),
          { message: nav + " " + width + "x" + height },
        )
        .toBe(true);
    }
  }
});
