import { expect, test } from "@playwright/test";

import { LESSON_IDS } from "../src/content/lessons/ids";
import { mockCloud, seedRecord } from "./double";

// The Radar offer is built with its flag on only in this run. Lesson progress is seeded: this is a shortcut past
// ten lessons, and the unit tests cover how the count is made.
const finished = (count: number) =>
  Object.fromEntries(
    LESSON_IDS.slice(0, count).map((id) => [id, { completed: true, bestScore: 100, attempts: 1 }]),
  );

const session = { userId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" };

test("nine lessons show the count and no offer", async ({ page }) => {
  await mockCloud(page, session);
  await seedRecord(page, { progress: finished(9) });
  await page.goto("/home");
  const card = page.getByRole("region", { name: "Radar" });
  await expect(card.getByText("Radar: 9 of 10 lessons")).toBeVisible();
  await expect(card.getByRole("button")).toHaveCount(0);
});

test("ten lessons offer the Radar, which can be deferred and activated after a reload", async ({ page }) => {
  await mockCloud(page, session);
  await seedRecord(page, { progress: finished(10) });
  await page.goto("/home");
  const card = page.getByRole("region", { name: "Radar" });
  await card.getByRole("button", { name: "Later" }).click();
  await page.reload();
  await expect(card.getByText("Radar is waiting for you")).toBeVisible();
  await card.getByRole("button", { name: "Activate" }).click();
  await page.reload();
  await expect(card.getByRole("status")).toContainText("Radar is switched on");
  await expect(card.getByRole("button")).toHaveCount(0);
});
