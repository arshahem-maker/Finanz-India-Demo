import { describe, expect, it } from "vitest";
import {
  adjustSplit,
  blankChallengeUrl,
  amountsFor,
  BUCKETS,
  creditReadiness,
  CREDIT_QUESTIONS,
  emergencyTarget,
  isValidSplit,
  monthsCovered,
  PRESETS,
  ringFill,
  type Split,
} from "./tools";
import { sipFutureValue } from "./sip";
import { buildMonthlyIcs, icsEscape } from "./ics";
import { complianceViolations } from "@/lib/compliance";

const sum = (s: Split) => BUCKETS.reduce((t, b) => t + s[b], 0);

describe("salary splitter", () => {
  it("both presets are valid and sum to 100", () => {
    for (const preset of Object.values(PRESETS)) {
      expect(isValidSplit(preset.split)).toBe(true);
    }
  });

  it("the India starter preset matches the spec: 50 · 10 · 20 · 20", () => {
    expect(PRESETS["india-starter"].split).toEqual({ needs: 50, family: 10, invest: 20, wants: 20 });
  });

  it("always sums to 100 when one bucket moves", () => {
    for (let value = 0; value <= 100; value += 7) {
      for (const id of BUCKETS) {
        const next = adjustSplit(PRESETS["india-starter"].split, id, value);
        expect(sum(next)).toBe(100);
        expect(next[id]).toBe(value);
      }
    }
  });

  it("shares the remainder equally when the other buckets are all zero", () => {
    const start: Split = { needs: 100, family: 0, invest: 0, wants: 0 };
    const next = adjustSplit(start, "needs", 40);
    expect(sum(next)).toBe(100);
    expect(next.needs).toBe(40);
  });

  it("per-bucket rupee amounts always add up to take-home exactly", () => {
    const takeHome = 61_234;
    for (const preset of Object.values(PRESETS)) {
      const amounts = amountsFor(takeHome, preset.split);
      expect(BUCKETS.reduce((t, b) => t + amounts[b], 0)).toBe(takeHome);
    }
  });

  it("clamps out-of-range values", () => {
    expect(adjustSplit(PRESETS["india-starter"].split, "needs", 150).needs).toBe(100);
    expect(adjustSplit(PRESETS["india-starter"].split, "needs", -5).needs).toBe(0);
  });
});

describe("SIP tool (uses the lesson engine)", () => {
  it("matches the spec example: ₹2,000 for 10 years at 8% is about ₹3.7 lakh", () => {
    const { value } = sipFutureValue({ monthly: 2000, years: 10, annualRate: 0.08 });
    expect(value).toBeGreaterThan(360_000);
    expect(value).toBeLessThan(380_000);
  });
});

describe("calendar file for the SIP day", () => {
  const dtstamp = new Date("2026-12-12T03:00:00Z");

  it("builds a monthly recurring event on the chosen day", () => {
    const ics = buildMonthlyIcs({ title: "SIP day", dayOfMonth: 7, description: "Your monthly SIP", uid: "finanz-sip", dtstamp });
    expect(ics).toContain("RRULE:FREQ=MONTHLY;BYMONTHDAY=7");
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("END:VCALENDAR");
    expect(ics).toContain("UID:finanz-sip@finanz-india.local");
  });

  it("rejects days that do not exist in every month", () => {
    expect(() => buildMonthlyIcs({ title: "x", dayOfMonth: 29, description: "", uid: "u", dtstamp })).toThrow(RangeError);
    expect(() => buildMonthlyIcs({ title: "x", dayOfMonth: 0, description: "", uid: "u", dtstamp })).toThrow(RangeError);
  });

  it("escapes commas, semicolons and newlines", () => {
    expect(icsEscape("a,b;c\nd")).toBe("a\\,b\\;c\\nd");
  });
});

describe("emergency fund", () => {
  it("target is three to six months of essentials", () => {
    expect(emergencyTarget(30_000)).toEqual({ min: 90_000, max: 180_000 });
  });

  it("months covered handles zero and negative inputs", () => {
    expect(monthsCovered(0, 30_000)).toBe(0);
    expect(monthsCovered(90_000, 0)).toBe(0);
    expect(monthsCovered(-5, 30_000)).toBe(0);
    expect(monthsCovered(90_000, 30_000)).toBe(3);
  });

  it("the ring fill stays between 0 and 1", () => {
    expect(ringFill(10_000_000, 30_000)).toBe(1);
    expect(ringFill(0, 30_000)).toBe(0);
    expect(ringFill(90_000, 30_000)).toBeCloseTo(0.5);
  });
});

describe("credit readiness", () => {
  it("has five questions, each with three options worth 0, 1 or 2 points", () => {
    expect(CREDIT_QUESTIONS).toHaveLength(5);
    for (const q of CREDIT_QUESTIONS) {
      expect(q.options.map((o) => o.points).sort()).toEqual([0, 1, 2]);
    }
  });

  it("the best answers give the top level with no tips", () => {
    const best = Object.fromEntries(CREDIT_QUESTIONS.map((q) => [q.id, 0]));
    const result = creditReadiness(best);
    expect(result).toMatchObject({ points: 10, max: 10, level: "ready", tips: [] });
  });

  it("the worst answers give the starting level with a tip for each question", () => {
    const worst = Object.fromEntries(CREDIT_QUESTIONS.map((q) => [q.id, 2]));
    const result = creditReadiness(worst);
    expect(result.level).toBe("getting-started");
    expect(result.tips).toHaveLength(5);
  });

  it("unanswered questions count as zero and do not crash", () => {
    expect(creditReadiness({})).toMatchObject({ points: 0, level: "getting-started" });
  });

  it("passes the compliance check on every tip and question", () => {
    for (const q of CREDIT_QUESTIONS) {
      expect(complianceViolations(q.question)).toEqual([]);
      for (const o of q.options) expect(complianceViolations(o.tip + o.label)).toEqual([]);
    }
  });
});

describe("blank payday challenge", () => {
  it("links to the exercise with no query values", () => {
    const url = blankChallengeUrl("https://example.test/");
    expect(url).toBe("https://example.test/tools/splitter");
    expect(url).not.toMatch(/[?&=]|\d{3,}/);
  });
});
