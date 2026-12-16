import { expect, test, type Page } from "@playwright/test";

// Setup shortcut: start from a stored onboarded learner, as in shell.spec.ts.
const onboarded = () => {
  if (localStorage.getItem("finanz-india-v1")) return;
  localStorage.setItem(
    "finanz-india-v1",
    JSON.stringify({
      state: {
        answers: { stage: "first_job", goal: "first_sip" },
        isAdult: true,
        onboardedAt: "2026-12-01T09:00:00.000Z",
      },
      version: 1,
    }),
  );
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(onboarded);
});

// The scroll position of whichever element scrolls: the window on desktop, the phone-frame wrapper on mobile.
const scrollY = (page: Page) =>
  page.evaluate(() => {
    if (document.documentElement.scrollHeight > window.innerHeight + 4) return window.scrollY;
    const el = Array.from(document.querySelectorAll("*")).find((e) => {
      const s = getComputedStyle(e);
      return (
        (s.overflowY === "auto" || s.overflowY === "scroll") && e.scrollHeight > e.clientHeight + 4
      );
    });
    return el ? el.scrollTop : window.scrollY;
  });

test("a tab comes back at the scroll position it was left at", async ({ page }) => {
  await page.goto("/home");
  // Wait until the page content is tall enough to scroll, because the tab loads its content after mount.
  await expect
    .poll(() =>
      page.evaluate(() => {
        if (document.documentElement.scrollHeight > window.innerHeight + 4) return true;
        return Array.from(document.querySelectorAll("*")).some((e) => {
          const s = getComputedStyle(e);
          return (
            (s.overflowY === "auto" || s.overflowY === "scroll") &&
            e.scrollHeight > e.clientHeight + 4
          );
        });
      }),
    )
    .toBe(true);
  // A real wheel scroll over the content, so the check works on whichever element scrolls.
  await page.mouse.move(200, 400);
  await page.mouse.wheel(0, 2000);
  await expect.poll(() => scrollY(page)).toBeGreaterThan(0);
  const left = await scrollY(page);

  await page.getByRole("link", { name: "Academy", exact: true }).click();
  await expect(page).toHaveURL(/\/academy$/);
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/home$/);
  await expect.poll(() => scrollY(page)).toBe(left);
});

test("the presenter reserves QR space before the image arrives and keeps it after loading", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "The presenter rail is desktop only.");
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      const box = document.querySelector('[data-testid="presenter-qr"]');
      if (!box || box.querySelector("img") || !box.clientHeight) return;
      sessionStorage.setItem("test-qr-height", String(box.clientHeight));
      observer.disconnect();
    });
    observer.observe(document, { subtree: true, childList: true, attributes: true });
  });
  await page.goto("/home");
  await expect(page.getByAltText("QR code to open this prototype on a phone")).toBeVisible();
  const initial = await page.evaluate(() => Number(sessionStorage.getItem("test-qr-height")));
  expect(initial).toBe(96);
  expect((await page.getByTestId("presenter-qr").boundingBox())?.height).toBe(initial);
});
