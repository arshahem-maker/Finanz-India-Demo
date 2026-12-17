import { test, expect, type Page } from "@playwright/test";
async function start(page: Page, connected = false) {
  const writes: string[] = [];
  page.on("request", (r) => {
    if (r.method() !== "GET" || new URL(r.url()).pathname.startsWith("/api/"))
      writes.push(r.method());
  });
  await page.goto("/lab/in");
  const control = (key: string) => page.locator('[data-control="' + key + '"]');
  await control("lessons-1").click();
  if (connected) await control("toggle-connected").click();
  await control("jump-radar").click();
  await page.getByRole("button", { name: "Open phone" }).click();
  const view = page.locator("[data-scope]");
  const click = (name: string | RegExp) =>
    view.getByRole("button", { name, exact: typeof name === "string" }).click();
  await click(/^Connections.*\//);
  return { click, view, writes };
}
test("four sample sources recommend Mail, consent is cancellable and retries remove obsolete rows", async ({
  page,
}) => {
  const { click, view, writes } = await start(page, true);
  await expect(view.getByText("4 / 8")).toBeVisible();
  await expect(view.getByText("Next · Mail")).toBeVisible();
  await click(/^Mail.*Add/);
  await click("Continue");
  await click("Not now");
  await expect(view.getByText("4 / 8")).toBeVisible();
  await click(/^Bills.*Ready/);
  await click("Simulate stale data");
  await expect(view.getByText("3 / 8")).toBeVisible();
  for (const trial of ["partial", "expired", "failed", "duplicate"]) {
    await click(/^Bills/);
    await click("Retry");
    await view.getByRole("combobox").selectOption(trial);
    await click("Allow sample");
    if (trial === "duplicate") await click("Confirm import");
    await expect(view.getByText(trial === "duplicate" ? "4 / 8" : "3 / 8")).toBeVisible();
  }
  await click(/^Bills.*Ready/);
  await click("Revoke access");
  await expect(view.getByText("3 / 8")).toBeVisible();
  await click("Back");
  await expect(view.getByText("₹0", { exact: true })).toBeVisible();
  expect(writes).toEqual([]);
});
test("local file review validates, discards, edits and disconnects without uploads", async ({
  page,
}) => {
  const { click, view, writes } = await start(page);
  await expect(view.getByText("0 / 8")).toBeVisible();
  await click(/^Bills/);
  await click("Continue");
  await view.getByText("Import sample JSON").click();
  const upload = (value: string) =>
    view.getByLabel("JSON file").setInputFiles({
      name: "sample.json",
      mimeType: "application/json",
      buffer: Buffer.from(value),
    });
  for (const bad of ["{", "x".repeat(32769)]) {
    await upload(bad);
    await expect(view.getByRole("alert")).toBeVisible();
  }
  await upload(await view.locator("pre").innerText());
  await click("Discard");
  await expect(view.getByText("0 / 8")).toBeVisible();
  await click(/^Bills/);
  await click("Continue");
  await click("Enter sample amount");
  await view.getByRole("textbox").fill("2600.25");
  await click("Confirm import");
  await click("Back");
  await expect(view.getByText("₹4,203", { exact: true })).toBeVisible();
  await click(/^Connections/);
  await click(/^Bills/);
  await click("Disconnect");
  await click("Back");
  await expect(view.getByText("₹0", { exact: true })).toBeVisible();
  expect(writes).toEqual([]);
});
