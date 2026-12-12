import { z } from "zod";

// Lesson content schema (MASTER_PROMPT §5.3, §8.3, §9.1). Every lesson is validated in unit tests.

const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "lowercase letters, digits and dashes");
const sourceId = z
  .string()
  .regex(/^[FG]-\d{2}$/)
  .optional();

const quizOption = z.object({
  id,
  label: z.string().min(1).max(80),
  correct: z.boolean(),
  feedback: z.string().min(1).max(200),
});

export const cardSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("intro"),
    title: z.string().min(1).max(60),
    body: z.string().min(1).max(240),
  }),
  z.object({
    type: z.literal("concept"),
    title: z.string().min(1).max(60),
    body: z.string().min(1).max(420),
    sourceId,
    glossary: z.string().optional(),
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
