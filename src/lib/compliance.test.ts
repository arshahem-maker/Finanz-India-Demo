import { describe, expect, it } from "vitest";

import { complianceViolations } from "./compliance";

describe("complianceViolations", () => {
  it("passes plain educational copy", () => {
    expect(complianceViolations("A SIP is a habit, not a hype. Keep it going.")).toEqual([]);
  });

  it("flags guarantees, risk-free claims and return predictions", () => {
    expect(complianceViolations("This is guaranteed to grow")).toContain("guarantee");
    expect(complianceViolations("A risk-free way to invest")).toContain("risk-free");
    expect(complianceViolations("It will double your money")).toContain("return prediction");
  });

  it("flags buy or sell imperatives and named institutions", () => {
    expect(complianceViolations("You should buy this now")).toContain("buy/sell imperative");
    expect(complianceViolations("Open an account with Zerodha")).toContain("named institution");
  });
});
