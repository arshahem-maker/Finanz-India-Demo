import { expect, test } from "@playwright/test";

test("a fresh preview reaches its fictional receipt without creating a lead", async ({ page }) => {
  const writes: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET" && new URL(request.url()).pathname.startsWith("/api/")) writes.push(request.url());
  });
  await page.goto("/preview");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByText("₹3,000 left")).toBeVisible();
  await page.getByRole("button", { name: "Try a ₹5,000 repair" }).click();
  await expect(page.getByText("Short by ₹2,000")).toBeVisible();
  await page.getByLabel("Pause the example contribution").check();
  await expect(page.getByText("₹0 left")).toBeVisible();
  await page.getByRole("button", { name: "No", exact: true }).click();
  await expect(page.getByText(/Existing units remain invested/)).toBeVisible();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Review the simulation" }).click();
  await page.getByRole("button", { name: "Show example receipt" }).click();
  await expect(page.getByText(/Account opened: none/)).toBeVisible();
  expect(writes).toEqual([]);
});
