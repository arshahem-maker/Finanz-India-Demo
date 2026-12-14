import { test, expect, type Page } from "@playwright/test";

// Route renames from MASTER_PROMPT_V2 §9.0. Old links must answer with a permanent redirect to the new route,
// and the query string must survive.
const REDIRECTS: [string, string][] = [
  ["/learn", "/academy"],
  ["/tools", "/academy?tab=practice"],
  ["/tools/sip", "/academy/practice/sip"],
  ["/ask", "/ai"],
  ["/practice?from=sip-habit-not-hype", "/review?from=sip-habit-not-hype"],
];

for (const [from, to] of REDIRECTS) {
  test(`${from} redirects permanently to ${to}`, async ({ request }) => {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(
      new URL(res.headers()["location"], "http://localhost").pathname +
        new URL(res.headers()["location"], "http://localhost").search,
    ).toBe(to);
  });
}

const STORE_KEY = "finanz-india-v1";

// Onboarded device, so /home renders instead of redirecting to /start.
async function seedOnboarded(page: Page) {
  await page.addInitScript((key: string) => {
    if (localStorage.getItem(key)) return;
    const state = {
      answers: { stage: "first_job", goal: "first_sip", incomeBand: "25k_50k", name: "Asha" },
      isAdult: true,
      onboardedAt: "2026-12-01T09:00:00.000Z",
      kiwis: 20,
      hearts: 5,
      heartsRefillAt: null,
      progress: {},
      mode: "local",
      pending: [],
      leads: {},
    };
    localStorage.setItem(key, JSON.stringify({ state, version: 0 }));
  }, STORE_KEY);
}

test("the tab bar lists Home, Academy, Finanz AI, News and Shop, and the avatar opens Profile", async ({
  page,
}) => {
  await seedOnboarded(page);
  await page.goto("/home");
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const label of ["Home", "Academy", "Finanz AI", "News", "Shop"]) {
    await expect(nav.getByRole("link", { name: label })).toBeVisible();
  }
  await expect(nav.getByRole("link", { name: "Learn" })).toHaveCount(0);
  await page.getByRole("link", { name: "Profile", exact: true }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/profile$/);
});
