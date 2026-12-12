import { describe, expect, it } from "vitest";

import { cardOfferAllowed, pathFor } from "./personalization";

describe("pathFor", () => {
  it("maps each goal to its first path", () => {
    expect(pathFor({ goal: "first_sip" })).toBe("sip-path");
    expect(pathFor({ goal: "emergency_fund" })).toBe("safety-path");
    expect(pathFor({ goal: "credit_score" })).toBe("credit-path");
    expect(pathFor({ goal: "payday_gap" })).toBe("salary-path");
    expect(pathFor({ goal: "salary_slip" })).toBe("salary-path");
  });

  it("defaults to the SIP path before a goal is chosen", () => {
    expect(pathFor({})).toBe("sip-path");
  });
});

describe("cardOfferAllowed", () => {
  it("never shows a card offer to students", () => {
    expect(cardOfferAllowed({ stage: "student", incomeBand: "50k_1l" })).toBe(false);
  });

  it("hides the card CTA for income under 25k or undisclosed", () => {
    expect(cardOfferAllowed({ stage: "first_job", incomeBand: "lt_25k" })).toBe(false);
    expect(cardOfferAllowed({ stage: "first_job", incomeBand: "undisclosed" })).toBe(false);
  });

  it("allows the card offer for a salaried first-jobber on 25k or more", () => {
    expect(cardOfferAllowed({ stage: "first_job", incomeBand: "25k_50k" })).toBe(true);
  });
});
