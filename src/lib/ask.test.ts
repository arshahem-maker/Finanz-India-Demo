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

describe("Finanz AI refusals", () => {
  it("does not answer a question that names a provider, with no sources", () => {
    const result = answerQuestion("Is Zerodha safe for a beginner?");
    expect(result.sources).toHaveLength(0);
    expect(result.answer).toContain("does not name providers");
    expect(result.answer.endsWith(DISCLAIMER)).toBe(true);
  });
  it("does not answer a question that asks for a guaranteed return", () => {
    const result = answerQuestion("Can you guarantee my SIP will double?");
    expect(result.sources).toHaveLength(0);
    expect(result.answer).toContain("does not name providers");
  });
  it("still answers an ordinary lesson question about a SIP", () => {
    expect(answerQuestion("What is a SIP?").sources.length).toBeGreaterThan(0);
  });
});

describe("reviewed answers for the suggestion chips (ADR-041)", () => {
  it("every suggestion has a reviewed answer that passes compliance, cites real lessons and ends with the disclaimer", async () => {
    const { complianceViolations } = await import("./compliance");
    const { LESSONS } = await import("@/content/lessons");
    const { REVIEWED_ANSWERS } = await import("@/content/ask-answers");
    for (const chip of SUGGESTIONS) {
      const reviewed = REVIEWED_ANSWERS[chip];
      expect(reviewed, chip).toBeDefined();
      for (const id of reviewed.lessonIds) expect(LESSONS[id], `${chip} -> ${id}`).toBeDefined();
      const result = answerQuestion(chip);
      expect(result.mode).toBe("reviewed");
      expect(result.sources.length).toBeGreaterThan(0);
      expect(result.answer.endsWith(DISCLAIMER)).toBe(true);
      expect(complianceViolations(result.answer), chip).toEqual([]);
    }
  });
  it("free-form questions still use retrieval", () => {
    expect(answerQuestion("What is compounding?").mode).toBe("retrieval");
  });
});
