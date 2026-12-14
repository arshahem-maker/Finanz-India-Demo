import { describe, expect, it } from "vitest";
import { emo } from "@/lib/emo";
import { EMOJI_MANIFEST } from "@/content/emoji-manifest";

describe("emo", () => {
  it("splits a leading manifest emoji into a named emoji and text", () => {
    expect(emo("🎓 In short")).toEqual({ emoji: "graduation-cap", text: "In short" });
  });

  it("keeps text unchanged when there is no leading manifest emoji", () => {
    expect(emo("In short 🎓")).toEqual({ text: "In short 🎓" });
    expect(emo("🦄 not in the set")).toEqual({ text: "🦄 not in the set" });
  });

  it("handles multi-codepoint glyphs", () => {
    expect(emo("❤️ Red heart")).toEqual({ emoji: "red-heart", text: "Red heart" });
  });
});

describe("emoji manifest", () => {
  it("has a unique glyph for every entry", () => {
    const glyphs = Object.values(EMOJI_MANIFEST).map((e) => e.glyph);
    expect(new Set(glyphs).size).toBe(glyphs.length);
  });
});
