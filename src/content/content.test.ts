import { describe, expect, it } from "vitest";

import { complianceViolations } from "@/lib/compliance";
import { FACTS } from "./facts";
import { cardSchema, lessonSchema, type LessonCard } from "./schema";
import { LESSONS, pathComplete } from "./lessons";
import { GLOSSARY, glossaryEntry } from "./glossary";

function allStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(allStrings);
  if (value && typeof value === "object") return Object.values(value).flatMap(allStrings);
  return [];
}

function cardsOf(type: LessonCard["type"]) {
  return Object.values(LESSONS).flatMap((l) => l.cards.filter((c) => c.type === type));
}

describe("lesson content", () => {
  for (const lesson of Object.values(LESSONS)) {
    describe(lesson.id, () => {
      it("passes the lesson schema", () => {
        expect(lessonSchema.safeParse(lesson).success).toBe(true);
      });

      it("has exactly one correct option per quiz, and unique ids", () => {
        const quizzes = lesson.cards.filter(
          (c): c is Extract<LessonCard, { type: "quiz" }> => c.type === "quiz",
        );
        for (const quiz of quizzes) {
          expect(quiz.options.filter((o) => o.correct)).toHaveLength(1);
          expect(new Set(quiz.options.map((o) => o.id)).size).toBe(quiz.options.length);
        }
        const quizIds = quizzes.map((q) => q.id);
        expect(new Set(quizIds).size).toBe(quizIds.length);
      });

      it("cites only facts that exist in the register", () => {
        for (const card of lesson.cards) {
          if ("sourceId" in card && card.sourceId) {
            expect(FACTS).toHaveProperty(card.sourceId);
          }
        }
      });

      it("passes the compliance check on every string", () => {
        for (const text of allStrings(lesson)) {
          expect({ text, violations: complianceViolations(text) }).toEqual({
            text,
            violations: [],
          });
        }
      });
    });
  }

  it("validates card shapes individually", () => {
    expect(cardSchema.safeParse({ type: "intro", title: "Hi", body: "Hello" }).success).toBe(true);
    expect(cardSchema.safeParse({ type: "unknown" }).success).toBe(false);
  });

  it("the showcase lesson has its cards in order (eight from §9.3, plus the Lesson 1-style emoji list)", () => {
    const types = LESSONS["sip-habit-not-hype"].cards.map((c) => c.type);
    expect(types).toEqual([
      "intro",
      "emojiList",
      "concept",
      "slider",
      "quiz",
      "mythfact",
      "concept",
      "quiz",
      "summary",
    ]);
  });

  it("every poll carries demo shares, labelled on screen", () => {
    for (const poll of cardsOf("poll")) {
      expect(poll.type === "poll" && poll.demoShares.length).toBe(
        poll.type === "poll" ? poll.options.length : 0,
      );
    }
  });

  it("a path is not complete until every lesson in it is done", () => {
    expect(pathComplete("sip-path", new Set(["sip-habit-not-hype", "sip-first-checklist"]))).toBe(
      false,
    );
    expect(pathComplete("unknown-path", new Set())).toBe(false);
  });
});

describe("glossary", () => {
  it("has at least 30 entries with unique terms", () => {
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(30);
    expect(new Set(GLOSSARY.map((g) => g.term)).size).toBe(GLOSSARY.length);
  });

  it("covers every term that a lesson card links to", () => {
    const linked = Object.values(LESSONS).flatMap((l) =>
      l.cards.flatMap((c) => ("glossary" in c && c.glossary ? [c.glossary] : [])),
    );
    for (const term of linked) {
      expect(glossaryEntry(term), term).toBeDefined();
    }
  });

  it("passes the compliance check on every definition", () => {
    for (const entry of GLOSSARY) {
      expect({ term: entry.term, violations: complianceViolations(entry.definition) }).toEqual({
        term: entry.term,
        violations: [],
      });
    }
  });
});


describe("stories", () => {
  it("has four stories of five cards, each passing the card schema and compliance", async () => {
    const { STORIES } = await import("./stories");
    expect(STORIES).toHaveLength(4);
    for (const story of STORIES) {
      expect(story.cards).toHaveLength(5);
      for (const card of story.cards) {
        expect(cardSchema.safeParse(card).success, story.id).toBe(true);
        expect(complianceViolations(JSON.stringify(card)), story.id).toEqual([]);
      }
    }
  });
});
