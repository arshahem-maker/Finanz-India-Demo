import { defineConfig, devices } from "@playwright/test";

// Cloud-mode browser checks. scripts/e2e-cloud.sh builds the app in cloud mode and starts it on PORT first.
// Kept apart from playwright.config.ts so the default run (which needs local mode) never picks these up.
export default defineConfig({
  testDir: "e2e-cloud",
  fullyParallel: false,
  workers: 2,
  retries: 0,
  reporter: process.env.CI ? [["github"]] : "list",
  use: { baseURL: `http://localhost:${process.env.PORT ?? 3200}`, trace: "retain-on-failure" },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],
});
