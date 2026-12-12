// Copies the deck-kit PNGs into public/deck so Remotion can load them. Those copies are git-ignored.
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..", "..");
const from = join(root, "exports", "deck");
const to = join(root, "video", "public", "deck");
mkdirSync(to, { recursive: true });
for (const file of readdirSync(from)) {
  if (file.endsWith(".png")) copyFileSync(join(from, file), join(to, file));
}
console.log(`copied deck assets to ${to}`);
