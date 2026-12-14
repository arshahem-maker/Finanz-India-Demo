// Design lint for the Finanz v2 rebuild (MASTER_PROMPT_V2 §15.2).
// Phase 1 runs in WARN mode: it logs violations and never fails. Phase 9 switches it to error mode.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.resolve("src");
const MODE = "warn" as "warn" | "error";

const DISPLAY_FONT_ALLOWED = [
  "src/components/fz/full-screen-moment.tsx",
  "src/components/fz/chart-card.tsx",
];

const EMOJI_EXEMPT = [/src\/lib\/emo\.ts$/, /src\/content\/emoji-manifest\.ts$/, /\.test\.tsx?$/];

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
    readFileSync(file, "utf8")
      .split("\n")
      .forEach((text, i) => {
        const line = i + 1;
        const add = (rule: string) => out.push({ file: rel, line, rule });
        if (/font-display|var\(--font-display\)/.test(text) && !DISPLAY_FONT_ALLOWED.includes(rel)) {
          add("display font outside the allowed moments");
        }
        if (/font-display/.test(text) && text.includes("₹")) add("rupee sign in a Passion One string");
        if (/#[0-9a-fA-F]{6}\b/.test(text) && !rel.includes("/api/share/")) add("hex colour outside tokens");
        if (!EMOJI_EXEMPT.some((re) => re.test(rel)) && /\p{Extended_Pictographic}/u.test(text) && /[>"'`]/.test(text)) {
          add("raw emoji in UI text (use <Emoji> or emo())");
        }
        if (/backdrop-filter/.test(text)) add("backdrop-filter");
        if (/aurora-background|brand\/glass/.test(text) && /\/(learn|lesson|home|onboarding|start)/.test(rel)) {
          add("aurora or glass imported by a learner route");
        }
      });
  }
  return out;
}

describe("design lint (warn mode in Phase 1)", () => {
  it("reports violations without failing", () => {
    const violations = scan();
    const byRule = violations.reduce<Record<string, number>>((acc, v) => {
      acc[v.rule] = (acc[v.rule] ?? 0) + 1;
      return acc;
    }, {});
    console.warn(`[design-lint:${MODE}] ${violations.length} violations`, byRule);
    if (MODE === "error") expect(violations).toEqual([]);
    expect(violations.length).toBeGreaterThanOrEqual(0);
  });
});
