// Walkthrough video for the deck kit (MASTER_PROMPT Phase 9). Records the seven-step journey at 1280x800 with
// Playwright. Writes exports/deck/walkthrough.webm (the videos are not committed). Run:
//   BASE_URL=https://finanz-india-demo.vercel.app node scripts/record-walkthrough.mjs
// It seeds the device copy in local demo mode, so it creates no rows in the database.
import { mkdir, rename, rm } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const BASE_URL = process.env.BASE_URL ?? "https://finanz-india-demo.vercel.app";
const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "exports", "deck");
const tmpDir = path.join(outDir, ".video-tmp");
const SIP_PATH = ["sip-what-is-investing", "sip-habit-not-hype", "sip-direct-vs-regular", "sip-fno-is-not-a-shortcut", "sip-first-checklist"];

await mkdir(tmpDir, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: tmpDir, size: { width: 1280, height: 800 } },
});
await context.addInitScript(
  ({ key, ids }) => {
    if (localStorage.getItem(key)) return;
    const progress = Object.fromEntries(ids.map((id) => [id, { completed: true, bestScore: 80, attempts: 1 }]));
    const state = {
      answers: { stage: "first_job", goal: "first_sip", incomeBand: "25k_50k", name: "Asha" },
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
  { key: "finanz-india-v1", ids: SIP_PATH },
);

const page = await context.newPage();
const pause = (ms) => page.waitForTimeout(ms);

await page.goto(`${BASE_URL}/home`);
await page.waitForLoadState("networkidle");
await pause(2500);
await page.goto(`${BASE_URL}/lesson/sip-habit-not-hype`);
await pause(3000);
await page.goto(`${BASE_URL}/academy/practice/sip`);
await pause(3000);
await page.goto(`${BASE_URL}/offer/peepal-first-sip`);
await pause(3000);
await page.goto(`${BASE_URL}/handoff/peepal-first-sip`);
await page.getByRole("button", { name: "Next: Partner account" }).click();
await page.waitForURL(/\/partner\//);
await pause(1500);
const next = page.getByRole("button", { name: "Next", exact: true });
await page.getByLabel("One-time password").fill("123456");
await next.click();
await page.getByText("Verify your bank account").waitFor();
await next.click();
await page.getByText("Review & sign").waitFor();
await next.click();
await page.getByText("Fund your first SIP").waitFor();
await next.click();
await page.waitForURL(/\/done\//);
await pause(3000);
await page.goto(`${BASE_URL}/engine`);
await pause(4000);

const video = page.video();
await context.close();
await browser.close();
const recorded = await video.path();
await rename(recorded, path.join(outDir, "walkthrough.webm"));
await rm(tmpDir, { recursive: true, force: true });
console.log("wrote", path.join(outDir, "walkthrough.webm"));
