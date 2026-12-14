// Captures the live Finanz Engine lesson 1 demo for fidelity review (MASTER_PROMPT_V2 §3.3).
// Writes docs/reference/finanz/engine-lesson-NN.png and engine-lesson.txt.
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('docs/reference/finanz');
const URL = 'https://finanzapp.io/engine';
const MAX_STEPS = 20;

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
await page.goto(URL, { waitUntil: 'networkidle' });

await page.getByText('Start Your Journey!').first().click();
await page.getByRole('button', { name: 'INIZIAMO!' }).click();

const texts = [];
for (let step = 1; step <= MAX_STEPS; step++) {
  await page.waitForTimeout(700);
  const n = String(step).padStart(2, '0');
  await page.screenshot({ path: path.join(OUT, `engine-lesson-${n}.png`) });
  texts.push(`--- step ${n} ---\n${(await page.innerText('body')).trim()}`);
  const next = page.getByRole('button', { name: /CONTINUA/i });
  if ((await next.count()) === 0) break;
  await next.first().click();
}

await writeFile(path.join(OUT, 'engine-lesson.txt'), texts.join('\n\n'), 'utf8');
await browser.close();
console.log(`captured ${texts.length} steps`);
