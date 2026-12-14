// Lighthouse CI puppeteer script: seeds an onboarded learner on this device before each audited page,
// so /home and the lessons render instead of redirecting to the splash. Local demo mode, no cloud.
const STORE_KEY = "finanz-india-v1";

module.exports = async (browser) => {
  const origin = process.env.LHCI_BASE_URL ?? "http://localhost:3100";
  const page = await browser.newPage();
  await page.goto(`${origin}/start`, { waitUntil: "domcontentloaded" });
  await page.evaluate((key) => {
    const onboardedAt = new Date().toISOString();
    const ids = ["welcome-to-finanz", "sip-what-is-investing", "sip-habit-not-hype", "sip-when-markets-dip", "sip-direct-vs-regular", "sip-fno-is-not-a-shortcut", "sip-first-checklist"];
    const progress = Object.fromEntries(ids.map((id) => [id, { completed: true, bestScore: 80, attempts: 1 }]));
    const state = {
      answers: { stage: "first_job", goal: "first_sip", isAdult: true, onboardedAt },
      isAdult: true,
      onboardedAt,
      kiwis: 40,
      hearts: 5,
      heartsRefillAt: null,
      progress,
      mode: "local",
      pending: [],
      pendingLessons: [],
      leads: {},
    };
    localStorage.setItem(key, JSON.stringify({ state, version: 0 }));
  }, STORE_KEY);
  await page.close();
};
