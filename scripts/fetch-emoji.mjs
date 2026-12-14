// Downloads Microsoft Fluent Emoji 3D PNGs (MIT) listed in src/content/emoji-manifest.ts,
// converts them to 160x160 WebP and writes public/emoji/<slug>.webp (MASTER_PROMPT_V2 §7.2).
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = await readFile('src/content/emoji-manifest.ts', 'utf8');
const entries = [...SRC.matchAll(/^\s+"?([a-z0-9-]+)"?: \{ folder: "([^"]+)"/gm)].map((m) => ({
  slug: m[1],
  folder: m[2],
}));
const OUT = path.resolve('public/emoji');
await mkdir(OUT, { recursive: true });

const fileStem = (folder) => folder.toLowerCase().replace(/[^a-z0-9-]+/g, '_').replace(/^_|_$/g, '');
const failures = [];
let total = 0;
for (const { slug, folder } of entries) {
  const url = `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/${encodeURIComponent(folder)}/3D/${fileStem(folder)}_3d.png`;
  const res = await fetch(url);
  if (!res.ok) {
    failures.push(`${slug} (${res.status}) ${url}`);
    continue;
  }
  const buf = await sharp(Buffer.from(await res.arrayBuffer()))
    .resize(160, 160, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 82 })
    .toBuffer();
  total += buf.length;
  await writeFile(path.join(OUT, `${slug}.webp`), buf);
}
await writeFile(
  path.join(OUT, 'LICENSE'),
  'Emoji artwork: Microsoft Fluent Emoji (3D), MIT License. https://github.com/microsoft/fluentui-emoji\n',
  'utf8',
);
console.log(`wrote ${entries.length - failures.length} emoji, ${(total / 1024).toFixed(0)} KB total`);
if (failures.length) {
  console.error(`failed:\n${failures.join('\n')}`);
  process.exit(1);
}
