import { expect, test, type Page } from "@playwright/test";
import zlib from "node:zlib";

// Initial JavaScript on /home (MASTER_PROMPT_V2 §12.2). The original budget was 180 KB gzipped. The framework
// alone (React DOM and the Next.js client) is about 147 KB, and motion adds about 52 KB, so 180 KB cannot be
// reached on this stack without removing motion from Home. The owner revised the budget to 265 KB (ADR-054),
// with headroom over the measured 258 KB. Change the number here and in docs/DECISIONS.md together.
const BUDGET_KB = 265;

const STORE_KEY = "finanz-india-v1";

async function seedOnboarded(page: Page) {
  await page.addInitScript((key: string) => {
    if (localStorage.getItem(key)) return;
    const onboardedAt = "2026-12-01T09:00:00.000Z";
    const state = {
      answers: { stage: "first_job", goal: "first_sip", isAdult: true, onboardedAt },
      isAdult: true,
      onboardedAt,
      kiwis: 0,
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

test("initial JavaScript on /home is within the revised budget", async ({ page }, testInfo) => {
  // One profile is enough: the bundle is the same on both, and the mobile profile is the one the spec measures.
  test.skip(
    testInfo.project.name !== "mobile",
    "the bundle is measured once, on the mobile profile",
  );
  await seedOnboarded(page);

  const gzipped: number[] = [];
  const counted = new Set<string>();
  page.on("response", async (response) => {
    const url = new URL(response.url());
    if (!url.pathname.startsWith("/_next/static/chunks/") || !url.pathname.endsWith(".js")) return;
    if (counted.has(url.pathname)) return;
    counted.add(url.pathname);
    try {
      gzipped.push(zlib.gzipSync(await response.body()).length);
    } catch {
      // A response whose body the browser dropped (for example a cancelled preload) is not part of the load.
    }
  });

  await page.goto("/home");
  await expect(page.getByText("Your personal path")).toBeVisible();
  await page.waitForLoadState("networkidle");

  const totalKb = gzipped.reduce((sum, bytes) => sum + bytes, 0) / 1024;
  test
    .info()
    .annotations.push({
      type: "bundle",
      description: `${totalKb.toFixed(1)} KB gzipped (budget ${BUDGET_KB} KB)`,
    });
  console.log(
    `Initial JavaScript on /home: ${totalKb.toFixed(1)} KB gzipped (budget ${BUDGET_KB} KB)`,
  );
  expect(totalKb, "initial JavaScript on /home, gzipped (KB)").toBeLessThanOrEqual(BUDGET_KB);
});

test("Home discovers its journey image before learner hydration", async ({ request }) => {
  const response = await request.get("/home");
  expect(response.ok()).toBe(true);
  const html = await response.text();
  const links = html.match(/<link [^>]+>/g) ?? [];
  expect(
    links.filter((link) =>
      ['rel="preload"', 'as="image"', 'href="/emoji/open-book.webp"', 'fetchPriority="high"'].every(
        (part) => link.toLowerCase().includes(part.toLowerCase()),
      ),
    ),
  ).toHaveLength(1);
});
