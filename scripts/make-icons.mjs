// Generates the PWA icons from the white logo (MASTER_PROMPT §8.14). Run: node scripts/make-icons.mjs
// Outputs public/icons/icon-192.png, icon-512.png and icon-512-maskable.png on the brand green.
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const logo = await readFile(path.join(root, "public/brand/finanz-logo-white.svg"));
const BRAND = { r: 0x17, g: 0x38, b: 0x0e, alpha: 1 }; // #17380e, the theme colour

async function icon(size, logoShare, outName) {
  const logoWidth = Math.round(size * logoShare);
  const logoPng = await sharp(logo, { density: 300 }).resize({ width: logoWidth }).png().toBuffer();
  const { height: logoHeight } = await sharp(logoPng).metadata();
  await sharp({ create: { width: size, height: size, channels: 4, background: BRAND } })
    .composite([{ input: logoPng, left: Math.round((size - logoWidth) / 2), top: Math.round((size - logoHeight) / 2) }])
    .png()
    .toFile(path.join(root, "public/icons", outName));
  console.log("wrote", outName);
}

await mkdir(path.join(root, "public/icons"), { recursive: true });
await icon(192, 0.7, "icon-192.png");
await icon(512, 0.7, "icon-512.png");
// Maskable icons keep the logo inside the central 80% safe zone, so launchers can crop them.
await icon(512, 0.5, "icon-512-maskable.png");
