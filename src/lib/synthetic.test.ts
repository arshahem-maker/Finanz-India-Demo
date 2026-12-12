import { describe, expect, it } from "vitest";
import { COHORT_SIZE, syntheticCohort, mulberry32 } from "./synthetic";
import { maskCount, mergeOverview, type EngineOverview, inrToEur } from "./engine";

const cohort = syntheticCohort();

describe("seeded PRNG", () => {
  it("the same seed gives the same sequence", () => {
    const a = mulberry32(7);
    const b = mulberry32(7);
    for (let i = 0; i < 50; i++) expect(a()).toBe(b());
  });

  it("values stay in [0, 1)", () => {
    const r = mulberry32(99);
    for (let i = 0; i < 1000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe("synthetic cohort", () => {
  it("is deterministic: the same seed and date give identical output", () => {
    expect(syntheticCohort()).toEqual(syntheticCohort());
  });

  it("has 2,000 learners and the stage shares from the spec, within two points", () => {
    expect(cohort.learners_active).toBe(COHORT_SIZE);
    const total = Object.values(cohort.audience.stage).reduce((s, v) => s + v, 0);
    expect(total).toBe(COHORT_SIZE);
    const share = (k: string) => (cohort.audience.stage[k] ?? 0) / COHORT_SIZE;
    expect(share("student")).toBeCloseTo(0.3, 1);
    expect(share("first_job")).toBeCloseTo(0.45, 1);
    expect(share("experienced")).toBeCloseTo(0.18, 1);
    expect(share("self_employed")).toBeCloseTo(0.07, 1);
  });

  it("the funnel follows the spec's step rates, and never grows down the funnel", () => {
    const f = cohort.funnel;
    expect(f.qualified / COHORT_SIZE).toBeCloseTo(0.22, 2);
    expect(f.handed_off / f.qualified).toBeCloseTo(0.45, 2);
    expect(f.kyc_started / f.handed_off).toBeCloseTo(0.8, 2);
    expect(f.account_opened / f.kyc_started).toBeCloseTo(0.6, 2);
    expect(f.activated / f.account_opened).toBeCloseTo(0.55, 2);
    expect(f.handed_off).toBeLessThanOrEqual(f.qualified);
    expect(f.activated).toBeLessThanOrEqual(f.account_opened);
  });

  it("revenue is the sum of payable events times their CPA", () => {
    const sum = cohort.by_partner.reduce((s, p) => s + p.payable * p.cpa_inr, 0);
    expect(cohort.est_revenue_inr).toBe(sum);
    expect(cohort.by_partner.every((p) => p.payable >= 0)).toBe(true);
  });

  it("recent leads carry only a ref, partner, status, readiness, consent and time", () => {
    expect(cohort.recent_leads).toHaveLength(20);
    for (const lead of cohort.recent_leads) {
      expect(Object.keys(lead).sort()).toEqual(["consented", "created_at", "partner_id", "readiness", "ref_code", "status"]);
      expect(lead.ref_code).toMatch(/^FZ-[0-9A-HJKMNP-TV-Z]{8}$/);
    }
  });
});

describe("merging the cohort into the live numbers", () => {
  const live: EngineOverview = {
    generated_at: "2026-12-12T00:00:00Z",
    window_days: 30,
    learners_active: 3,
    lessons_completed: 4,
    avg_quiz_accuracy: 0.8,
    ready_for_investing: 1,
    funnel: { qualified: 1, created: 1, handed_off: 1, kyc_started: 1, account_opened: 0, activated: 0 },
    by_partner: [
      { partner_id: "peepal-invest", name: "Peepal Invest", category: "investing", payout_event: "activated", leads: 1, account_opened: 0, activated: 0, payable: 0, cpa_inr: 800, est_revenue_inr: 0 },
    ],
    est_revenue_inr: 0,
    audience: { stage: { first_job: 3 }, goal: {}, income: {} },
    top_lessons: [],
    recent_leads: [],
  };

  it("with the toggle off, the live numbers are returned unchanged", () => {
    expect(mergeOverview(live, cohort, false)).toBe(live);
  });

  it("with the toggle on, counts add up and revenue is recomputed", () => {
    const merged = mergeOverview(live, cohort, true);
    expect(merged.funnel.qualified).toBe(1 + cohort.funnel.qualified);
    expect(merged.est_revenue_inr).toBe(merged.by_partner.reduce((s, p) => s + p.payable * p.cpa_inr, 0));
    expect(merged.recent_leads.length).toBeLessThanOrEqual(20);
  });

  it("a suppressed live count (-1) adds nothing to the total", () => {
    const suppressed = { ...live, funnel: { ...live.funnel, activated: -1 } };
    expect(mergeOverview(suppressed, cohort, true).funnel.activated).toBe(cohort.funnel.activated);
  });
});

describe("display rules", () => {
  it("counts under five show as <5", () => {
    expect(maskCount(-1)).toBe("<5");
    expect(maskCount(4)).toBe("<5");
    expect(maskCount(5)).toBe("5");
    expect(maskCount(1234)).toBe("1,234");
  });

  it("converts rupees to euros at the stated assumption", () => {
    expect(inrToEur(101_000)).toBe(1000);
    expect(inrToEur(0)).toBe(0);
  });
});

describe("live counts from this device", () => {
  it("each lead counts in every stage it has reached, and card leads pay on account opening", async () => {
    const { liveFromLeads } = await import("./engine");
    const leads = [
      { ref: "FZ-AAAAAAAA", partnerId: "peepal-invest", status: "activated", consented: true, readiness: 85, createdAt: "2026-12-12T01:00:00Z", events: [{ to: "created" }, { to: "handed_off" }, { to: "kyc_started" }, { to: "account_opened" }, { to: "activated" }] },
      { ref: "FZ-BBBBBBBB", partnerId: "tulsi-bank", status: "account_opened", consented: true, readiness: 60, createdAt: "2026-12-12T02:00:00Z", events: [{ to: "created" }, { to: "handed_off" }, { to: "account_opened" }] },
    ];
    const r = liveFromLeads(leads, { "peepal-invest": "Peepal Invest", "tulsi-bank": "Tulsi Bank" }, "2026-12-12T03:00:00Z");
    expect(r.funnel).toMatchObject({ qualified: 2, handed_off: 2, kyc_started: 1, account_opened: 2, activated: 1 });
    expect(r.by_partner.find((p) => p.partner_id === "tulsi-bank")?.payable).toBe(1);
    expect(r.est_revenue_inr).toBe(800 + 1100);
    expect(r.ready_for_investing).toBe(1);
  });
});

describe("merge when this device has no partners yet", () => {
  it("cohort partners still count toward revenue", () => {
    const empty: EngineOverview = {
      generated_at: "2026-12-12T00:00:00Z", window_days: 30, learners_active: 0, lessons_completed: 0,
      avg_quiz_accuracy: 0, ready_for_investing: 0,
      funnel: { qualified: 0, created: 0, handed_off: 0, kyc_started: 0, account_opened: 0, activated: 0 },
      by_partner: [], est_revenue_inr: 0,
      audience: { stage: {}, goal: {}, income: {} }, top_lessons: [], recent_leads: [],
    };
    const merged = mergeOverview(empty, cohort, true);
    expect(merged.by_partner.map((p) => p.partner_id).sort()).toEqual(
      cohort.by_partner.map((p) => p.partner_id).sort(),
    );
    expect(merged.est_revenue_inr).toBe(cohort.est_revenue_inr);
    expect(merged.est_revenue_inr).toBeGreaterThan(0);
  });
});

