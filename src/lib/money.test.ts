import { describe, expect, it } from "vitest";

import { formatINR, inrWords } from "./money";

describe("formatINR", () => {
  it("uses Indian digit grouping", () => {
    expect(formatINR(100000)).toBe("₹1,00,000");
    expect(formatINR(1234567)).toBe("₹12,34,567");
  });

  it("rounds to whole rupees", () => {
    expect(formatINR(999.6)).toBe("₹1,000");
  });
});

describe("inrWords", () => {
  it("expresses lakhs and crores", () => {
    expect(inrWords(370000)).toBe("₹3.7 lakh");
    expect(inrWords(12500000)).toBe("₹1.25 crore");
    expect(inrWords(100000)).toBe("₹1 lakh");
  });

  it("falls back to en-IN below one lakh", () => {
    expect(inrWords(42000)).toBe("₹42,000");
  });
});
