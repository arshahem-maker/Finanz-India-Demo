// Automated WCAG 2.2 AA scan of the main screens with axe-core, at phone and desktop widths.
// Usage: BASE_URL=http://localhost:3100 node scripts/a11y-scan.mjs
// Automated scanning finds only part of what a screen-reader user meets. It does not replace a manual test.
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const PAGES = ["/start", "/preview", "/academy/practice/splitter", "/academy?tab=practice", "/academy", "/about", "/engine", "/offer/peepal-first-sip", "/handoff/peepal-first-sip", "/profile", "/profile/privacy"];
const WIDTHS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 900 },
];

const browser = await chromium.launch();
let seriousTotal = 0;
for (const vp of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  for (const path of PAGES) {
    await page.goto(BASE + path, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(800);
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const serious = result.violations.filter((v) => ["serious", "critical"].includes(v.impact));
    seriousTotal += serious.length;
    console.log(`${vp.name} ${path} landed=${new URL(page.url()).pathname} passed=${result.passes.length} violations=${result.violations.length} serious=${serious.length}`);
    for (const v of serious) console.log(`   ${v.impact} ${v.id} (${v.nodes.length} nodes): ${v.help}`);
  }
  await ctx.close();
}
await browser.close();
console.log(seriousTotal === 0 ? "No serious or critical violations." : `${seriousTotal} serious or critical violations.`);
process.exitCode = seriousTotal === 0 ? 0 : 1;
