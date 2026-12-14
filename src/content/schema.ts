import { z } from "zod";

import { EMOJI_MANIFEST, type EmojiName } from "./emoji-manifest";

// Lesson content schema (MASTER_PROMPT §5.3, §8.3, §9.1). Every lesson is validated in unit tests.

const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "lowercase letters, digits and dashes");
const sourceId = z
  .string()
  .regex(/^[FG]-\d{2}$/)
  .optional();

// Emoji names come from the self-hosted manifest, so a card cannot name an emoji that is not shipped.
const emojiName = z.enum(Object.keys(EMOJI_MANIFEST) as [EmojiName, ...EmojiName[]]);

const quizOption = z.object({
  id,
  label: z.string().min(1).max(80),
  correct: z.boolean(),
  feedback: z.string().min(1).max(200),
});

export const cardSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("intro"),
    icon: emojiName.optional(),
    title: z.string().min(1).max(60),
    body: z.string().min(1).max(240),
    callout: z.string().min(1).max(240).optional(),
  }),
  z.object({
    type: z.literal("concept"),
    icon: emojiName.optional(),
    title: z.string().min(1).max(60),
    body: z.string().min(1).max(420),
    sourceId,
    glossary: z.string().optional(),
  }),
  // Lesson 1 (MASTER_PROMPT_V2 §10.1): a list of icon rows, with an optional callout under it.
  z.object({
    type: z.literal("emojiList"),
    icon: emojiName.optional(),
    title: z.string().min(1).max(60),
    items: z.array(z.object({ icon: emojiName, text: z.string().min(1).max(120) })).min(2).max(5),
    callout: z.string().min(1).max(240).optional(),
  }),
  // A statistic with its source, and an optional donut showing the share (Engine card 6 style).
  z.object({
    type: z.literal("stat"),
    icon: emojiName.optional(),
    title: z.string().min(1).max(60),
    callout: z.string().min(1).max(240),
    sourceId: z.string().regex(/^[FG]-\d{2}$/),
    body: z.string().min(1).max(240),
    donut: z.object({ share: z.number().min(0).max(100), label: z.string().min(1).max(40) }).optional(),
  }),
  // Charts are computed in src/lib (never typed in), and the footnote is mandatory (§13.2).
  z.object({
    type: z.literal("chart"),
    kind: z.enum(["lesson1-inflation", "lesson1-invested"]),
    title: z.string().min(1).max(60),
    body: z.string().min(1).max(240),
    footnote: z.string().min(1).max(240),
  }),
  z.object({
    type: z.literal("complete"),
    icon: emojiName.optional(),
    title: z.string().min(1).max(60),
    body: z.string().min(1).max(240),
    callout: z.string().min(1).max(240).optional(),
  }),
  z.object({
    type: z.literal("slider"),
    // sip: monthly habit · expense: yearly fee drag · payoff: card balance · ctc: pay breakdown · emergency: months covered
    kind: z.enum(["sip", "expense", "payoff", "ctc", "emergency"]),
    title: z.string().min(1).max(60),
    body: z.string().min(1).max(240),
    footnote: z.string().min(1).max(240),
  }),
  z.object({
    type: z.literal("splitter"),
    title: z.string().min(1).max(60),
    body: z.string().min(1).max(240),
    footnote: z.string().min(1).max(240),
  }),
  z.object({
    type: z.literal("quiz"),
    id,
    title: z.string().min(1).max(60),
    question: z.string().min(1).max(160),
    options: z.array(quizOption).min(3).max(4),
  }),
  z.object({
    type: z.literal("poll"),
    id,
    title: z.string().min(1).max(60),
    question: z.string().min(1).max(160),
    options: z
      .array(z.object({ id, label: z.string().min(1).max(80) }))
      .min(2)
      .max(4),
    // Demo distribution, always labelled "Demo data" on screen.
    demoShares: z.array(z.number().min(0).max(100)),
  }),
  z.object({
    type: z.literal("mythfact"),
    title: z.string().min(1).max(60),
    myth: z.string().min(1).max(160),
    fact: z.string().min(1).max(240),
    sourceId,
  }),
  z.object({
    type: z.literal("checklist"),
    id,
    title: z.string().min(1).max(60),
    items: z
      .array(z.object({ id, label: z.string().min(1).max(80) }))
      .min(2)
      .max(8),
  }),
  z.object({
    type: z.literal("summary"),
    title: z.string().min(1).max(60),
    takeaways: z.array(z.string().min(1).max(160)).length(3),
    nextUp: z.string().min(1).max(80),
  }),
]);

export type LessonCard = z.infer<typeof cardSchema>;

export const lessonSchema = z.object({
  id,
  title: z.string().min(1).max(60),
  pathId: z.enum(["salary-path", "safety-path", "sip-path", "credit-path", "shield-path"]),
  minutes: z.number().int().min(1).max(10),
  cards: z.array(cardSchema).min(3).max(12),
});

export type Lesson = z.infer<typeof lessonSchema>;
