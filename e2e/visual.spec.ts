import { expect, test, type Page } from "@playwright/test";

import { LESSONS } from "../src/content/lessons";

// Visual regression (MASTER_PROMPT_V2 §15.4). Baselines are Linux images, produced in the official
// Playwright container so CI and the baseline agree. Runs on the Pixel 7 profile only, and only on
// Linux: on another platform the screenshots would not match the committed baselines.
test.skip(({ isMobile, browserName }) => browserName !== "chromium" || !isMobile, "Visual baselines are the Pixel 7 profile only.");
test.skip(process.platform !== "linux", "Visual baselines are generated on Linux (see docs/QA_SCRIPT.md).");

// Motion (§11) is part of the product, but a screenshot must not catch a transition halfway. Reduced motion
// makes the entrances instant, so every baseline shows the settled screen.
test.use({ reducedMotion: "reduce" });

const STORE_KEY = "finanz-india-v1";
const LESSON_ID = "welcome-to-finanz";
const COMPARE = { maxDiffPixelRatio: 0.01, animations: "disabled" as const };

async function seedDevice(page: Page, streak = 0) {
  await page.addInitScript(
    ({ key, streakCount }: { key: string; streakCount: number }) => {
      if (localStorage.getItem(key)) return;
      const onboardedAt = "2026-12-01T09:00:00.000Z";
      const state = {
        answers: { stage: "first_job", goal: "first_sip", isAdult: true, onboardedAt },
        isAdult: true,
        onboardedAt,
        kiwis: 40,
        hearts: 5,
        heartsRefillAt: null,
        progress: {},
        streak: { count: streakCount, best: streakCount, freezes: 1, lastActiveDay: null },
        mode: "local",
        pending: [],
        pendingLessons: [],
        leads: {},
      };
      localStorage.setItem(key, JSON.stringify({ state, version: 0 }));
    },
    { key: STORE_KEY, streakCount: streak },
  );
}

// Plays Lesson 1 up to (not past) the card with this title, answering the quiz correctly on the way.
async function playLessonTo(page: Page, title: string | null) {
  await page.goto(`/lesson/${LESSON_ID}`);
  await page.getByRole("button", { name: "Let's start!", exact: true }).click();
  for (const card of LESSONS[LESSON_ID].cards) {
    if (title && "title" in card && card.title === title) return;
    if (card.type === "quiz") {
      await page.getByRole("button", { name: card.options.find((o) => o.correct)!.label, exact: true }).click();
    }
    await page.getByRole("button", { name: card.type === "summary" || card.type === "complete" ? "Finish" : "Continue", exact: true }).click();
  }
}

test("home", async ({ page }) => {
  await seedDevice(page);
  await page.goto("/home");
  await expect(page.getByText("Your personal path")).toBeVisible();
  await expect(page).toHaveScreenshot("home.png", COMPARE);
});

test("onboarding step 1", async ({ page }) => {
  await page.goto("/start");
  await expect(page.getByRole("heading").first()).toBeVisible();
  await expect(page).toHaveScreenshot("onboarding-1.png", COMPARE);
});

test("lesson 1, card 1 (welcome)", async ({ page }) => {
  await seedDevice(page);
  await page.goto(`/lesson/${LESSON_ID}`);
  await page.getByRole("button", { name: "Let's start!", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Welcome!" })).toBeVisible();
  await expect(page).toHaveScreenshot("lesson1-card1.png", COMPARE);
});

test("lesson 1, card 5 (real problems)", async ({ page }) => {
  await seedDevice(page);
  await playLessonTo(page, "Real problems, real solutions");
  await expect(page.getByRole("heading", { name: "Real problems, real solutions" })).toBeVisible();
  await expect(page).toHaveScreenshot("lesson1-card5.png", COMPARE);
});

test("lesson 1, card 6 (what if we had invested)", async ({ page }) => {
  await seedDevice(page);
  await playLessonTo(page, "What if we'd invested it?");
  await expect(page.getByRole("heading", { name: "What if we'd invested it?" })).toBeVisible();
  await expect(page).toHaveScreenshot("lesson1-card6.png", COMPARE);
});

test("quiz with an answer selected", async ({ page }) => {
  await seedDevice(page);
  await playLessonTo(page, "Test yourself");
  const quiz = LESSONS[LESSON_ID].cards.find((c) => c.type === "quiz")!;
  await page.getByRole("button", { name: quiz.options[0].label, exact: true }).click();
  await expect(page).toHaveScreenshot("quiz-selected.png", COMPARE);
});

test("results", async ({ page }) => {
  await seedDevice(page);
  await playLessonTo(page, null);
  await expect(page.getByRole("heading", { name: "Your results" })).toBeVisible();
  await expect(page).toHaveScreenshot("results.png", COMPARE);
});

test("streak sheet", async ({ page }) => {
  await seedDevice(page, 7);
  await page.goto("/home?streak=1");
  await expect(page.getByRole("heading", { name: "Your streak" })).toBeVisible();
  await expect(page).toHaveScreenshot("streak.png", COMPARE);
});

test("finanz ai", async ({ page }) => {
  await seedDevice(page);
  await page.goto("/ai");
  await expect(page.getByLabel("Ask a question")).toBeVisible();
  await expect(page).toHaveScreenshot("ai.png", COMPARE);
});

test("academy", async ({ page }) => {
  await seedDevice(page);
  await page.goto("/academy");
  await expect(page.getByRole("heading", { name: "Academy" })).toBeVisible();
  await expect(page).toHaveScreenshot("academy.png", COMPARE);
});
