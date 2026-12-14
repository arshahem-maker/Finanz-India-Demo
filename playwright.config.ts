import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 3100);
const BASE_URL = process.env.BASE_URL ?? `http://localhost:${PORT}`;

// Local runs and CI build the app, then serve it in demo (local) mode for determinism.
// BASE_URL=<https://prod> skips the local server and runs the prod smoke test against the live site.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  // Five workers locally. Eight overloaded this machine: background VMs and browsers share its 10 cores, and
  // the test-run timeouts that followed were load, not app failures. CI keeps its own default.
  workers: process.env.CI ? undefined : 5,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    // WebKit on iPhone 14 (MASTER_PROMPT_V2 §15.3). Opt-in with E2E_WEBKIT=1, so the default run stays fast.
    ...(process.env.E2E_WEBKIT
      ? [{ name: "webkit-iphone", use: { ...devices["iPhone 14"] } }]
      : []),
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `npm run start -- -p ${PORT}`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !process.env.CI,
        env: { NEXT_PUBLIC_FORCE_LOCAL_MODE: "true" },
      },
});
