import { describe, expect, it } from "vitest";
import { safeOverview } from "./engine-public";

const base = {
  window_days: 30, classification: "unclassified_demo",
  learners_active: 12, meaningful_actions: 40, repeat_learners: 4,
  sources: { direct: 5, campus: 4, community: 3, unknown: 0 },
  retention: { d1: { eligible: 6, returned: 3 }, d7: null, d30: null },
};
describe("public engine schema", () => {
  it("accepts the suppressed aggregate shape", () => {
    expect(safeOverview.safeParse(base).success).toBe(true);
  });
  it("rejects any extra field, such as a referral row or a reference code", () => {
    expect(safeOverview.safeParse({ ...base, leads: [{ ref: "FZ-ABCDEFGH" }] }).success).toBe(false);
    expect(safeOverview.safeParse({ ...base, user_id: "x" }).success).toBe(false);
  });
  it("rejects an extra field inside a cohort", () => {
    const bad = { ...base, retention: { d1: { eligible: 6, returned: 3, user_ids: [] }, d7: null, d30: null } };
    expect(safeOverview.safeParse(bad).success).toBe(false);
  });
  it("rejects a cell with zero eligible people, so no empty denominator is shown", () => {
    const bad = { ...base, retention: { d1: { eligible: 0, returned: 0 }, d7: null, d30: null } };
    expect(safeOverview.safeParse(bad).success).toBe(false);
  });
  it("accepts withheld numbers as null rather than zero", () => {
    const withheld = { ...base, learners_active: null, meaningful_actions: null, repeat_learners: null, sources: null };
    expect(safeOverview.safeParse(withheld).success).toBe(true);
  });
});
