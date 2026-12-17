import { test, expect } from "@playwright/test";
import { courses } from "../src/features/radar/courses";

test("Italian first ten from scratch, later, reload and activate", async ({ page }) => {
  await page.goto("/it?tab=home");
  const dialog = page.getByRole("dialog");
  const btn = (name: string) => dialog.getByRole("button", { name, exact: true });
  await page.getByRole("button", { name: /CONTINUA.*investimento/i }).click();
  for (const [i, u] of courses.it.slice(0, 10).entries()) {
    await expect(dialog.getByText(u.question)).toBeVisible();
    await btn(u.options[u.correct]).click();
    await btn("Completa lezione").click();
    await expect(dialog.getByText(/Riepilogo/)).toContainText("+20 Kiwi");
    if (i < 9) await dialog.getByRole("button", { name: /Avanti/ }).click();
  }
  await btn("Più tardi").click();
  await btn("Torna al percorso").click();
  await page.getByRole("navigation").getByLabel("Radar").click();
  await page.reload();
  await page.getByRole("button", { name: "Attiva", exact: true }).click();
  await expect(page.getByText("Radar acceso")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Radar acceso")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("finanz-india-v1"))).toBeNull();
});
test("guest saves an answer, comes back offline and replays without another reward", async ({
  page,
  context,
}) => {
  await page.goto("/in?tab=path");
  const dialog = page.getByRole("dialog");
  const btn = (name: string) => dialog.getByRole("button", { name, exact: true });
  const start = page.getByRole("button", { name: /Welcome to Finanz/ });
  await start.click();
  await btn("₹1,250").click();
  await btn("Leave lesson").click();
  await btn("Save and exit").click();
  await expect(start).toContainText("RESUME");
  await page.reload();
  await start.click();
  await expect(dialog.getByText("Review this")).toBeVisible();
  await context.setOffline(true);
  await btn("Finish lesson").click();
  await expect(dialog.getByText(/Recap/)).toContainText("+10 Kiwi");
  await btn("Return to map").click();
  await start.click();
  await btn("₹750").click();
  await btn("Finish lesson").click();
  await expect(dialog.getByText(/Recap/)).toContainText("+0 Kiwi");
  await btn("Return to map").click();
  await page.getByRole("combobox").selectOption("sip-path");
  await expect(start).toContainText("Completed");
  await page.getByRole("button", { name: /UPI fraud help/ }).click();
  await expect(dialog.getByText(/cashback/)).toBeVisible();
  await context.setOffline(false);
});
