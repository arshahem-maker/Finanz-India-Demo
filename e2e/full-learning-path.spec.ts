import { expect, test } from "@playwright/test";

import { walkOnboarding } from "./onboarding-helpers";
import { LESSONS, PATH_LESSONS } from "../src/content/lessons";

test("a fresh learner completes the five lessons and may decline the offer", async ({ page }) => {
  // Walks five full lessons in one test, so it needs more than the default budget on slower engines such as WebKit.
  test.slow();
  await walkOnboarding(page);
  await page.getByRole("button", { name: /Go to my learning home/i }).click();
  for (const lessonId of PATH_LESSONS["sip-path"]) {
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole("link", { name: /Start your journey!|Continue your journey/ }).click();
    await expect(page).toHaveURL(new RegExp(`/lesson/${lessonId}$`));
    const lesson = LESSONS[lessonId];
    // Lesson 1 opens on a dark "Ready to begin?" moment before its first card (MASTER_PROMPT_V2 §9.3).
    if (lessonId === "welcome-to-finanz") await page.getByRole("button", { name: "Let's start!", exact: true }).click();
    for (const card of lesson.cards) {
      if (card.type === "quiz") await page.getByRole("button", { name: card.options.find((option) => option.correct)!.label, exact: true }).click();
      if (card.type === "poll") await page.getByRole("button", { name: card.options[0].label, exact: true }).click();
      if (card.type === "mythfact") await page.getByRole("button", { name: "Reveal the fact" }).click();
      if (card.type === "checklist") {
        for (const [index, item] of card.items.entries()) await page.getByLabel(item.label).selectOption(index === 0 ? "reviewed" : "skipped");
        await expect(page.getByText(`1 of ${card.items.length} reviewed`)).toBeVisible();
      }
      await page.getByRole("button", { name: card.type === "summary" || card.type === "complete" ? "Finish" : "Continue", exact: true }).click();
    }
    await expect(page.getByRole("heading", { name: "Your results" })).toBeVisible();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
  await expect(page.getByText("6 of 6 lessons")).toBeVisible();
  await page.reload();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("finanz-india-v1")!).state.checklists);
  expect(saved["sip-first-checklist:first-sip-checklist:v1"].pan).toBe("reviewed");
  expect(saved["sip-first-checklist:first-sip-checklist:v1"].bank).toBe("skipped");
  await page.getByRole("link", { name: "See what's next" }).click();
  await page.getByRole("button", { name: "Not now" }).click();
  const leads = await page.evaluate(() => JSON.parse(localStorage.getItem("finanz-india-v1")!).state.leads);
  expect(Object.keys(leads)).toHaveLength(0);
});
