// Deck kit (MASTER_PROMPT Phase 9). Writes the journey screenshots, the engine screenshot and a QR code to
// exports/deck/. Run: BASE_URL=https://finanz-india-demo.vercel.app node scripts/export-deck.mjs
//
// It seeds the device copy in local demo mode, so the walk-through creates no rows in the database.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import QRCode from "qrcode";

const BASE_URL = process.env.BASE_URL ?? "https://finanz-india-demo.vercel.app";
const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "exports", "deck");
const SIP_PATH = [
  "sip-what-is-investing",
  "sip-habit-not-hype",
  "sip-direct-vs-regular",
  "sip-fno-is-not-a-shortcut",
  "sip-first-checklist",
];
const STORE_KEY = "finanz-india-v1";

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();

async function seededContext(viewport, scale) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: scale });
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
    { key: STORE_KEY, ids: SIP_PATH },
  );
  return context;
}

// Phone-sized journey screens, two pixels per point, with the presenter chrome hidden (?capture=1).
const phone = await seededContext({ width: 390, height: 844 }, 2);
const page = await phone.newPage();
const shot = async (name, url) => {
  await page.goto(`${BASE_URL}${url}${url.includes("?") ? "&" : "?"}capture=1`);
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: path.join(outDir, name), fullPage: false });
  console.log("wrote", name);
};

// Onboarding is the first-run screen, so it uses a fresh context with nothing seeded.
const fresh = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const freshPage = await fresh.newPage();
await freshPage.goto(`${BASE_URL}/start?capture=1`);
await freshPage.waitForLoadState("networkidle");
await freshPage.screenshot({ path: path.join(outDir, "01-onboarding.png") });
console.log("wrote 01-onboarding.png");
await fresh.close();
await shot("02-home.png", "/home");
await shot("03-lesson.png", "/lesson/sip-habit-not-hype");
await shot("04-offer.png", "/offer/peepal-first-sip");
await shot("05-handoff.png", "/handoff/peepal-first-sip");

// The partner steps need a real request on the device, so walk through the handoff and the KYC screens.
await page.goto(`${BASE_URL}/handoff/peepal-first-sip?capture=1`);
await page.getByRole("button", { name: "Next: Partner account" }).click();
await page.waitForURL(/\/partner\/peepal-invest\/FZ-/);
const partnerUrl = new URL(page.url());
const ref = partnerUrl.pathname.split("/").pop();
await page.waitForLoadState("networkidle");
await page.screenshot({ path: path.join(outDir, "06-partner-kyc.png") });
console.log("wrote 06-partner-kyc.png");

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
await page.waitForLoadState("networkidle");
await page.screenshot({ path: path.join(outDir, "07-back-in-finanz.png") });
console.log("wrote 07-back-in-finanz.png", ref);

// The engine console on a laptop, two pixels per point.
const laptop = await seededContext({ width: 1440, height: 900 }, 2);
const engine = await laptop.newPage();
await engine.goto(`${BASE_URL}/engine?capture=1`);
await engine.waitForLoadState("networkidle");
await engine.screenshot({ path: path.join(outDir, "08-engine.png") });
console.log("wrote 08-engine.png");

await browser.close();

const qr = await QRCode.toBuffer(BASE_URL, { width: 1024, margin: 2, color: { dark: "#17380E", light: "#FFFFFF" } });
await writeFile(path.join(outDir, "qr-prod.png"), qr);
console.log("wrote qr-prod.png");
