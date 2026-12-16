import { expect, test, type Page } from "@playwright/test";

import { mockCloud, seedRecord } from "./double";

// Browser checks for the cloud-mode erase and session paths. The hosted service is replaced by a test double at the
// network boundary (see double.ts). These checks prove the app's own behaviour on each reply. They do not prove the
// hosted service's behaviour.

const erase = async (page: Page) => {
  await page.getByLabel("Type DELETE to confirm").fill("DELETE");
  await page.getByRole("button", { name: "Erase my data" }).click();
};

test("a disconnected erase keeps the device copy and says nothing was confirmed", async ({
  page,
}) => {
  const session = { userId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" };
  await mockCloud(page, session);
  await seedRecord(page, {});
  await page.route("**/api/me/delete", (route) => route.abort());

  await page.goto("/profile/privacy");
  await erase(page);

  await expect(page.getByText("We could not confirm the erase. Please try again.")).toBeVisible();
  const kept = await page.evaluate(
    () => JSON.parse(localStorage.getItem("finanz-india-v1") ?? "{}").state,
  );
  expect(kept.kiwis).toBe(40);
  expect(kept.answers.stage).toBe("first_job");
});

test("a refused erase keeps the device copy and says nothing was deleted", async ({ page }) => {
  await mockCloud(page, { userId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" });
  await seedRecord(page, {});
  await page.route("**/api/me/delete", (route) =>
    route.fulfill({
      status: 500,
      json: { error: { code: "delete_failed", message: "Could not delete your data" } },
    }),
  );

  await page.goto("/profile/privacy");
  await erase(page);

  await expect(
    page.getByText(
      "We could not erase your data. Nothing was deleted on this device. Please try again.",
    ),
  ).toBeVisible();
  const kept = await page.evaluate(
    () => JSON.parse(localStorage.getItem("finanz-india-v1") ?? "{}").state,
  );
  expect(kept.kiwis).toBe(40);
});

test("a confirmed erase clears this device and returns the learner to the start", async ({
  page,
}) => {
  await mockCloud(page, { userId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" });
  await seedRecord(page, {});
  await page.route("**/api/me/delete", (route) => route.fulfill({ status: 204, body: "" }));

  await page.goto("/profile/privacy");
  await erase(page);

  await expect(page).toHaveURL(/\/start$/);
  const after = await page.evaluate(
    () => JSON.parse(localStorage.getItem("finanz-india-v1") ?? "{}").state,
  );
  expect(after.kiwis).toBe(0);
  expect(after.answers).toEqual({});
});

test("late login: queued work of the earlier learner is never sent to the new session", async ({
  page,
}) => {
  const session = { userId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" }; // the new session
  await mockCloud(page, session);
  await seedRecord(page, {
    pendingLessons: [
      {
        operationId: "11111111-1111-4111-8111-111111111111",
        lessonId: "sip-what-is-investing",
        userId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        attempts: [],
      },
    ],
  });
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/lessons/complete")) sent.push(request.url());
  });

  await page.goto("/home");
  await page.waitForLoadState("networkidle");

  expect(sent).toEqual([]);
  const left = await page.evaluate(
    () => JSON.parse(localStorage.getItem("finanz-india-v1") ?? "{}").state.pendingLessons,
  );
  expect(left).toHaveLength(1);
});

test("the same queued work is sent once the session really belongs to its learner (positive control)", async ({
  page,
}) => {
  const session = { userId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" };
  await mockCloud(page, session);
  await seedRecord(page, {
    pendingLessons: [
      {
        operationId: "11111111-1111-4111-8111-111111111111",
        lessonId: "sip-what-is-investing",
        userId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        attempts: [],
      },
    ],
  });
  const bodies: string[] = [];
  await page.route("**/api/lessons/complete", async (route) => {
    bodies.push(route.request().postData() ?? "");
    await route.fulfill({ json: { stats: { kiwis: 50, hearts: 5 } } });
  });

  await page.goto("/home");
  await expect.poll(() => bodies.length, { timeout: 10_000 }).toBe(1);
  expect(JSON.parse(bodies[0]).operationId).toBe("11111111-1111-4111-8111-111111111111");
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            JSON.parse(localStorage.getItem("finanz-india-v1") ?? "{}").state.pendingLessons.length,
        ),
      { timeout: 10_000 },
    )
    .toBe(0);
});
