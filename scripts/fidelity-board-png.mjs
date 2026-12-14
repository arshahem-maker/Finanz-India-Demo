// Renders docs/fidelity/board.html to docs/fidelity/board.png (full page, 1x), so the board can be shared as an image.
import { chromium } from '@playwright/test';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const board = path.resolve('docs/fidelity/board.html');
const out = path.resolve('docs/fidelity/board.png');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
await page.goto(pathToFileURL(board).href, { waitUntil: 'load' });
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(`board image written to ${path.relative(process.cwd(), out)}`);
