// Design lint for the Finanz v2 rebuild (MASTER_PROMPT_V2 §15.2).
// Phase 9 switched this to ERROR mode: any violation fails `npm run check`.
// Exemptions are listed with their reason. Add a path only with a one-line reason here.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.resolve("src");
const MODE = "error" as "warn" | "error";

// Passion One is a display face for a few named moments only. Everything else uses Inter.
const DISPLAY_FONT_ALLOWED = [
  "src/components/fz/full-screen-moment.tsx", // results, out of hearts, the spec's celebration moments
  "src/components/fz/chart-card.tsx", // chart headline (₹ is set in Inter inside this card)
  "src/components/onboarding/splash.tsx", // the splash headline (§9.1)
  "src/components/kiwi/kiwi-party.tsx", // the Kiwi Party header moment
  "src/app/not-found.tsx", // 404 headline
  "src/app/error.tsx", // error headline
  "src/components/brand/wordmark.tsx", // the logo wordmark
  "src/components/engine/engine-console.tsx", // Finanz Engine headlines (§14)
  "src/app/about/page.tsx", // About headlines (§14: Passion One on the Finanz site language)
];

// Raw emoji in JSX/TSX text. Lesson content (.ts) carries manifest emoji by design and is rendered
// through emo()/LessonTitle. The share image is an ImageResponse, which cannot render React components.
const EMOJI_EXEMPT = [
  /src\/lib\/emo\.ts$/, // the emoji splitter itself
  /src\/content\/emoji-manifest\.ts$/, // the emoji manifest
  /\.test\.tsx?$/,
  /src\/app\/api\/share\//, // ImageResponse text (satori)
];

// Literal colours are allowed only where Tailwind tokens cannot reach.
const HEX_EXEMPT = [
  /src\/lib\/brand-colors\.ts$/, // the single source of literal brand values (manifest, OG, QR, confetti)
  /src\/components\/illustrations\//, // journey and lesson artwork (SVG palette)
  /src\/app\/api\/share\//, // share image (satori)
  /src\/content\/offers\.ts$/, // fictional partner data (no brand colour is shown)
];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : /\.(tsx?|css)$/.test(name) ? [full] : [];
  });
}

type Violation = { file: string; line: number; rule: string };

function scan(): Violation[] {
  const out: Violation[] = [];
  for (const file of walk(SRC)) {
    const rel = path.relative(process.cwd(), file).split(path.sep).join("/");
    if (/\.test\.tsx?$/.test(rel) || rel.endsWith("globals.css")) continue;
    const isTsx = rel.endsWith(".tsx");
    const lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((text, i) => {
        const line = i + 1;
        const add = (rule: string) => out.push({ file: rel, line, rule });
        if (/font-display|var\(--font-display\)/.test(text) && !DISPLAY_FONT_ALLOWED.includes(rel)) {
          add("display font outside the allowed moments");
        }
        if (/font-display/.test(text) && text.includes("₹")) add("rupee sign in a Passion One string");
        if (/#[0-9a-fA-F]{6}\b/.test(text) && !HEX_EXEMPT.some((re) => re.test(rel))) {
          add("hex colour outside tokens");
        }
        if (isTsx && !EMOJI_EXEMPT.some((re) => re.test(rel)) && /\p{Extended_Pictographic}/u.test(text)) {
          add("raw emoji in UI text (use <Emoji> or emo())");
        }
        if (/backdrop-filter/.test(text)) add("backdrop-filter");
        // Button text is sentence case (MASTER_PROMPT_V2 §8.1). Headings may stay uppercase.
        if (isTsx && /uppercase/.test(text) && !/<h[1-6]/.test(text)) {
          const nearby = lines.slice(Math.max(0, i - 4), i + 3).join("\n");
          if (/<button|FzButton|<Button/.test(nearby)) add("uppercase button text");
        }
        if (/aurora-background|brand\/glass/.test(text) && /\/(learn|lesson|home|onboarding|start)/.test(rel)) {
          add("aurora or glass imported by a learner route");
        }
      });
  }
  return out;
}

describe(`design lint (${MODE} mode)`, () => {
  it("has no design-lint violations", () => {
    const violations = scan();
    const byRule = violations.reduce<Record<string, number>>((acc, v) => {
      acc[v.rule] = (acc[v.rule] ?? 0) + 1;
      return acc;
    }, {});
    if (violations.length > 0) console.warn(`[design-lint:${MODE}] ${violations.length} violations`, byRule, violations.slice(0, 20));
    expect(violations).toEqual([]);
  });
});
