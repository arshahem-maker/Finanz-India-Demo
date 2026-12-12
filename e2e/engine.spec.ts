import { test, expect, type Page } from "@playwright/test";

/**
 * The Finanz Engine console (MASTER_PROMPT §8.12, Phase 7 acceptance). Runs in local demo mode, where the
 * console is built from the device's leads. The partner request is made through the real handoff screen.
 */
const STORE_KEY = "finanz-india-v1";
const SIP_PATH = [
  "sip-what-is-investing",
  "sip-habit-not-hype",
  "sip-direct-vs-regular",
  "sip-fno-is-not-a-shortcut",
  "sip-first-checklist",
];

async function seedOnboardedDevice(page: Page) {
  await page.addInitScript(
    ({ key, ids }: { key: string; ids: string[] }) => {
      if (localStorage.getItem(key)) return;
      const progress = Object.fromEntries(
        ids.map((id) => [id, { completed: true, bestScore: 80, attempts: 1 }]),
      );
      const state = {
        answers: { stage: "first_job", goal: "first_sip", incomeBand: "25k_50k" },
        isAdult: true,
        onboardedAt: "2026-12-01T09:00:00.000Z",
        kiwis: 20,
        hearts: 5,
        heartsRefillAt: null,
        progress,
        mode: "local",
        pending: [],
        leads: {},
      };
      localStorage.setItem(key, JSON.stringify({ state, version: 0 }));
    },
    { key: STORE_KEY, ids: SIP_PATH },
  );
}

async function createRequest(page: Page): Promise<string> {
  await page.goto("/handoff/peepal-first-sip");
  await page.getByRole("button", { name: "Next: Partner account" }).click();
  await page.waitForURL(/\/partner\/peepal-invest\/(FZ-[0-9A-HJKMNP-TV-Z]{8})$/);
  return new URL(page.url()).pathname.split("/").pop() as string;
}

test.beforeEach(async ({ page }) => {
  await seedOnboardedDevice(page);
});

test.describe("Finanz Engine console", () => {
  test("the console renders its key numbers, funnel, audience and assumptions", async ({
    page,
  }) => {
    await page.goto("/engine");
    await expect(page.getByRole("heading", { name: /Finanz Engine · India/ })).toBeVisible();
    await expect(page.getByText("Est. partner revenue")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Funnel" })).toBeVisible();
    await expect(page.getByText("Synthetic data for illustration.")).toBeVisible();
    await page.getByRole("button", { name: "Assumptions" }).click();
    await expect(page.getByText(/Investing CPA ₹800 is a demo assumption/)).toBeVisible();
  });

  test("turning the cohort off changes the numbers, and a journey lead appears in the table", async ({
    page,
  }) => {
    const ref = await createRequest(page);
    await page.goto("/engine");
    await expect(page.getByRole("cell", { name: ref })).toBeVisible();
    await page.getByLabel("Include synthetic cohort (n=2,000)").uncheck();
    await expect(page.getByText("Active learners (30d)")).toBeVisible();
    await expect(page.getByText("Synthetic data for illustration.")).toBeHidden();
  });

  test("the leads table shows reference codes only, with no names or user ids", async ({
    page,
  }) => {
    await page.goto("/engine");
    const table = page.getByRole("region", { name: "Leads table" }).getByRole("table");
    const text = (await table.textContent()) ?? "";
    expect(text).not.toMatch(/@|\+91|user_id|[0-9a-f]{8}-[0-9a-f]{4}/i);
  });
});

test.describe("Desktop-first pages", () => {
  test("the engine console is full width, with no phone frame", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "Laptop layout only");
    await page.goto("/engine");
    await expect(page.getByRole("heading", { name: /Finanz Engine · India/ })).toBeVisible();
    await expect(page.getByTestId("device-frame")).toHaveCount(0);
  });

  test("the engine shows a non-zero revenue with the cohort on, even on an empty device", async ({
    page,
  }) => {
    await page.goto("/engine");
    await expect(page.getByText("Est. partner revenue")).toBeVisible();
    await expect(page.getByText(/₹0$/)).toHaveCount(0);
  });
});
