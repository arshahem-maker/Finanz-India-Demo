import { expect, test } from "@playwright/test";

for (const market of ["it", "in"]) {
  test(`lab isolation for ${market} without forced local mode`, async ({ page, baseURL }) => {
    const attempts: string[] = [];
    const key = "finanz-india-v1";
    const saved = JSON.stringify({ state: { kiwis: 137 }, version: 1 });
    await page.addInitScript(
      ({ key, saved }) => {
        if (!localStorage.getItem(key)) localStorage.setItem(key, saved);
      },
      { key, saved },
    );
    await page.route("**/*", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (
        url.origin !== new URL(baseURL!).origin ||
        request.method() !== "GET" ||
        url.pathname.startsWith("/api/")
      ) {
        attempts.push(request.method() + " " + url.pathname);
        return route.abort();
      }
      return route.continue();
    });
    await page.goto("/lab/" + market);
    await page.getByLabel("Tax season").check();
    await expect(page).toHaveURL(/tax-season/);
    await page.keyboard.press("r");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.getByRole("link", { name: "Reset to defaults" }).click();
    await expect(page.getByLabel("Tax season")).not.toBeChecked();
    await page.reload();
    await expect(page.getByRole("note")).toContainText("Simulation");
    expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe(saved);
    expect(attempts).toEqual([]);
  });
}

test("the native sample routes and lab comparison never touch learner or service state", async ({
  page,
  baseURL,
}) => {
  const requests: string[] = [];
  await page.route("**/*", (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (
      req.method() !== "GET" ||
      url.pathname.startsWith("/api/") ||
      url.origin !== new URL(baseURL!).origin
    ) {
      requests.push(req.method() + " " + url.pathname);
      return route.abort();
    }
    return route.continue();
  });
  for (const url of ["/in?tab=home", "/it?tab=home", "/lab/it?view=phone", "/lab/in?view=phone"]) {
    await page.goto(url);
    await page.getByRole("navigation").getByLabel("Radar").click();
    await expect(page.locator('[data-tab="radar"]')).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("finanz-india-v1"))).toBeNull();
  }
  expect(requests).toEqual([]);
});
