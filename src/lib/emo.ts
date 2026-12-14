import { emojiNameForGlyph, type EmojiName } from "@/content/emoji-manifest";

export type EmoParts = { emoji?: EmojiName; text: string };

// Splits a leading emoji off a content string, so copy can stay readable ("🎓 In short")
// and render as <Emoji> plus text. Only glyphs in the manifest are split off.
export function emo(input: string): EmoParts {
  const trimmed = input.trimStart();
  const [first] = new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(trimmed);
  const glyph = first?.segment ?? "";
  const name = glyph ? emojiNameForGlyph(glyph) : undefined;
  if (!name) return { text: input };
  return { emoji: name, text: trimmed.slice(glyph.length).trimStart() };
}
