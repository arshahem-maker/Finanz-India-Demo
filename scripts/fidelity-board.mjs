// Builds the fidelity board: each of our screens next to its Finanz reference (MASTER_PROMPT_V2 §3.5).
// Pairs come from docs/fidelity/pairs.json. Our screenshots are read from docs/fidelity/ours/<name>.png
// when present; a missing screenshot shows a placeholder so the board always renders.
//
// Default: writes docs/fidelity/board.html (references resolve inside the repo).
// --public: also copies the images into public/fidelity/ and writes public/fidelity/board.html,
//           so the presenter panel can link to it on the deployed site (/fidelity/board.html).
import { readFile, writeFile, mkdir, access, copyFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve('docs/fidelity');
const REF = path.resolve('docs/reference/finanz');
const PUBLIC = process.argv.includes('--public');
const OUT = PUBLIC ? path.resolve('public/fidelity') : ROOT;

const pairs = JSON.parse(await readFile(path.join(ROOT, 'pairs.json'), 'utf8'));
const exists = async (p) => access(p).then(() => true, () => false);

// Paths in the board are relative to the folder the board is written to.
const cell = async (src, label, fallback) => {
  if (src && (await exists(src))) {
    const rel = path.relative(OUT, src);
    return `<figure><img src="${rel}" width="390" alt="${label}"><figcaption>${label}</figcaption></figure>`;
  }
  return `<figure><div class="missing">${fallback}</div><figcaption>${label}</figcaption></figure>`;
};

const rows = [];
const copies = [];
for (const p of pairs) {
  const oursSrc = p.ours && path.join(ROOT, 'ours', p.ours);
  const refSrc = p.ref && path.join(REF, p.ref);
  if (PUBLIC) {
    if (oursSrc && (await exists(oursSrc))) copies.push([oursSrc, path.join(OUT, 'ours', p.ours)]);
    if (refSrc && (await exists(refSrc))) copies.push([refSrc, path.join(OUT, 'reference', p.ref)]);
  }
  const ours = await cell(oursSrc, `Ours: ${p.note ?? p.ours}`, `not captured yet: ${p.ours}`);
  const ref = await cell(refSrc, `Finanz: ${p.ref ?? 'none'}`, 'no public reference (inferred)');
  rows.push(`<div class="row">${ours}${ref}</div>`);
}

await mkdir(OUT, { recursive: true });
if (PUBLIC) {
  await mkdir(path.join(OUT, 'ours'), { recursive: true });
  await mkdir(path.join(OUT, 'reference'), { recursive: true });
  for (const [from, to] of copies) await copyFile(from, to);
}
await writeFile(
  path.join(OUT, 'board.html'),
  `<!doctype html><meta charset="utf-8"><title>Fidelity board</title>
<style>body{font:14px system-ui;background:#f4f4f2;margin:24px}.row{display:flex;gap:24px;margin-bottom:32px}
figure{margin:0}img{display:block;width:390px;height:auto;background:#fff;border-radius:12px}
.missing{width:390px;height:844px;display:grid;place-items:center;background:#fff;border:1px dashed #bbb;border-radius:12px;color:#777;text-align:center;padding:16px}
figcaption{margin-top:6px;color:#333}</style>
<h1>Finanz India fidelity board</h1>${rows.join('\n')}`,
  'utf8',
);
console.log(`board.html written to ${path.relative(process.cwd(), OUT)} with ${pairs.length} pairs${PUBLIC ? ` (${copies.length} images copied)` : ''}`);
