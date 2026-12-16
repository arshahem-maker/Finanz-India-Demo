import { expect, test, type BrowserContext, type Page } from "@playwright/test";

// Setup shortcut: these tests seed the stored record directly to reach a state that only a failed sync produces.
// They do not claim to exercise first-time onboarding.
const seed = () => {
  if (localStorage.getItem("finanz-india-v1")) return;
  localStorage.setItem(
    "finanz-india-v1",
    JSON.stringify({
      state: {
        answers: { stage: "first_job", goal: "first_sip" },
        isAdult: true,
        onboardedAt: "2026-12-01T09:00:00.000Z",
        pendingLessons: [
          {
            operationId: "11111111-1111-4111-8111-111111111111",
            lessonId: "sip-what-is-investing",
            userId: "user-a",
            attempts: [],
          },
          {
            operationId: "22222222-2222-4222-8222-222222222222",
            lessonId: "sip-habit-not-hype",
            userId: "user-a",
            attempts: [],
            quarantine: { code: "incomplete_assessment", at: "2026-12-16T10:00:00.000Z" },
          },
        ],
      },
      version: 1,
    }),
  );
};

const discardButton = (page: Page) => page.getByRole("button", { name: "Discard rejected work" });

test("Profile shows rejected work, and discarding it leaves waiting work on the device", async ({
  page,
}) => {
  await page.addInitScript(seed);

  await page.goto("/profile/privacy");
  await expect(page.getByRole("heading", { name: "Waiting on this device" })).toBeVisible();
  await expect(page.getByText(/1 action is waiting to be saved/)).toBeVisible();
  await expect(page.getByText(/1 action was rejected by the service/)).toBeVisible();

  await discardButton(page).click();
  await expect(discardButton(page)).toHaveCount(0);

  const remaining = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("finanz-india-v1") ?? "{}").state.pendingLessons as {
        operationId: string;
      }[],
  );
  expect(remaining.map((item) => item.operationId)).toEqual([
    "11111111-1111-4111-8111-111111111111",
  ]);
});

test("a second tab shows a discard made in the first tab, without reloading", async ({
  context,
}: {
  context: BrowserContext;
}) => {
  await context.addInitScript(seed);
  const first = await context.newPage();
  const second = await context.newPage();

  await first.goto("/profile/privacy");
  await second.goto("/profile/privacy");
  await expect(discardButton(second)).toBeVisible();

  await discardButton(first).click();
  // The second tab was not reloaded. It must learn the new record from the storage event.
  await expect(discardButton(second)).toHaveCount(0, { timeout: 5000 });
});
