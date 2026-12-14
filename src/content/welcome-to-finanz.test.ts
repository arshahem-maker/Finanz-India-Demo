import { describe, expect, it } from "vitest";

import { FACTS } from "@/content/facts";
import { welcomeToFinanz } from "@/content/lessons/welcome-to-finanz";
import { LESSONS, PATH_LESSONS } from "@/content/lessons";
import { lakh, realValueAfter, savedTotal, investedAfter } from "@/lib/lesson1";

// Lesson 1 composition and copy (MASTER_PROMPT_V2 §10.1, §15.1).
describe("Lesson 1: welcome-to-finanz", () => {
  it("has the eight cards of the Finanz Engine structure, in order", () => {
    expect(welcomeToFinanz.cards.map((c) => c.type)).toEqual([
      "intro",
      "emojiList",
      "concept",
      "stat",
      "chart",
      "chart",
      "quiz",
      "complete",
    ]);
  });

  it("is the first lesson of every path", () => {
    for (const [path, ids] of Object.entries(PATH_LESSONS)) {
      expect(ids[0], path).toBe("welcome-to-finanz");
    }
    expect(LESSONS["welcome-to-finanz"]).toBeDefined();
  });

  it("states the chart numbers that the code computes", () => {
    const [, , , , inflationChart, investedChart] = welcomeToFinanz.cards;
    expect(inflationChart.type === "chart" && inflationChart.body).toContain(`₹${lakh(savedTotal())} lakh`);
    expect(inflationChart.type === "chart" && inflationChart.body).toContain(`₹${lakh(realValueAfter(240))} lakh`);
    expect(investedChart.type === "chart" && investedChart.body).toContain(`₹${lakh(investedAfter(240))} lakh`);
  });

  it("cites only facts in the register", () => {
    for (const card of welcomeToFinanz.cards) {
      if (card.type === "concept" || card.type === "stat") {
        expect(FACTS[card.sourceId as keyof typeof FACTS], card.sourceId).toBeDefined();
      }
    }
  });

  it("has exactly one correct answer in its quiz", () => {
    const quiz = welcomeToFinanz.cards.find((c) => c.type === "quiz");
    expect(quiz?.type === "quiz" && quiz.options.filter((o) => o.correct)).toHaveLength(1);
  });
});
