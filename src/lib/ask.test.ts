import { describe, expect, it } from "vitest";
import { answerQuestion, DISCLAIMER, retrieve, SUGGESTIONS } from "./ask";

describe("Finanz AI retrieval", () => {
  it("answers each suggestion chip from a relevant lesson or term", () => {
    const expectations: Record<string, string> = {
      "What's a SIP?": "/lesson/sip-habit-not-hype",
      "Direct vs regular plan?": "/lesson/sip-direct-vs-regular",
      "CTC vs in-hand?": "/lesson/salary-ctc-vs-inhand",
      "How do credit scores work?": "/lesson/credit-score-basics",
      "Is this tip group legit?": "/lesson/shield-tip-groups",
    };
    for (const chip of SUGGESTIONS) {
      // The expected lesson must be among the top sources. A glossary entry may rank first.
      const hrefs = retrieve(chip).map((s) => s.href);
      expect(hrefs, chip).toContain(expectations[chip]);
    }
  });

  it("returns at most four sources, one per lesson or term", () => {
    const sources = retrieve("emergency fund savings");
    expect(sources.length).toBeLessThanOrEqual(4);
    expect(new Set(sources.map((s) => s.href)).size).toBe(sources.length);
  });

  it("says so when nothing matches, and still ends with the disclaimer", () => {
    const result = answerQuestion("zxqvbn unknown topic");
    expect(result.sources).toEqual([]);
    expect(result.answer).toContain("I don't have a lesson on that yet");
    expect(result.answer.endsWith(DISCLAIMER)).toBe(true);
  });

  it("every answer carries the disclaimer and passes the compliance check", async () => {
    const { complianceViolations } = await import("@/lib/compliance");
    for (const chip of SUGGESTIONS) {
      const result = answerQuestion(chip);
      expect(result.answer.endsWith(DISCLAIMER)).toBe(true);
      expect(complianceViolations(result.answer), chip).toEqual([]);
    }
  });

  it("empty or one-letter questions get no sources", () => {
    expect(retrieve("")).toEqual([]);
    expect(retrieve("a")).toEqual([]);
  });
});

describe("glossary terms named in a question rank first", () => {
  it("'What is a SIP?' answers with the SIP definition first", () => {
    expect(retrieve("What is a SIP?")[0].title).toBe("SIP");
  });
  it("'Explain compounding' answers with its definition first", () => {
    expect(retrieve("Explain compounding")[0].title).toBe("Compounding");
  });
});
