import { describe, expect, it } from "vitest";
import { offerEligible, OFFERS } from "./offers";
import { PATH_LESSONS } from "./lessons";

describe("demo offer eligibility", () => {
  const sip = new Set(PATH_LESSONS["sip-path"]);
  it("requires adult status, a known working stage and a completed path", () => {
    expect(offerEligible(OFFERS["peepal-first-sip"], sip, true, "first_job")).toBe(true);
    expect(offerEligible(OFFERS["peepal-first-sip"], sip, false, "first_job")).toBe(false);
    expect(offerEligible(OFFERS["peepal-first-sip"], sip, true, undefined)).toBe(false);
    expect(offerEligible(OFFERS["peepal-first-sip"], sip, true, "student")).toBe(false);
    expect(offerEligible(OFFERS["peepal-first-sip"], new Set(), true, "first_job")).toBe(false);
  });
  it("does not offer card acquisition even after credit lessons", () => {
    expect(offerEligible(OFFERS["tulsi-firstcard"], new Set(PATH_LESSONS["credit-path"]), true, "first_job")).toBe(false);
  });
});
