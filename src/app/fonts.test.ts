import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Guards the font setup from MASTER_PROMPT_V2 §6.1: Inter must load latin-ext (rupee sign),
// and Passion One is loaded only at the weights the display style uses.
const layout = readFileSync(path.resolve("src/app/layout.tsx"), "utf8");

describe("font setup", () => {
  it("loads Inter with latin-ext so the rupee sign renders in Inter", () => {
    expect(layout).toMatch(/const inter = Inter\(\{\s*subsets: \["latin", "latin-ext"\]/);
  });

  it("loads Passion One only at weights 400 and 700", () => {
    expect(layout).toMatch(/weight: \["400", "700"\]/);
  });
});
