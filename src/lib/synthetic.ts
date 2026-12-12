// Seeded synthetic cohort for the Finanz Engine console (MASTER_PROMPT §8.12). Deterministic: the same seed
// always gives the same cohort, so the console and the tests agree. Labelled "Synthetic data for illustration".
import type { EngineLead, EngineOverview, EnginePartner } from "@/lib/engine";

export const COHORT_SIZE = 2000;
export const COHORT_SEED = 20261212;

/** mulberry32: small, fast, deterministic PRNG. Returns a function that yields floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T extends string>(rand: () => number, weights: [T, number][]): T {
  const total = weights.reduce((s, [, w]) => s + w, 0);
  let x = rand() * total;
  for (const [value, w] of weights) {
    if (x < w) return value;
    x -= w;
  }
  return weights[weights.length - 1][0];
}

const STAGE: [string, number][] = [["student", 30], ["first_job", 45], ["experienced", 18], ["self_employed", 7]];
const GOAL: [string, number][] = [["first_sip", 40], ["emergency_fund", 20], ["credit_score", 15], ["payday_gap", 15], ["salary_slip", 10]];
const INCOME: [string, number][] = [["lt_25k", 35], ["25k_50k", 40], ["50k_1l", 18], ["gt_1l", 7]];
const LESSON_IDS = ["salary-ctc-vs-inhand", "sip-habit-not-hype", "safety-emergency-fund", "credit-score-basics", "shield-tip-groups"];
const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

// Step rates from the spec: qualified 22% of learners, then each step converts the one before it.
const RATE = { qualified: 0.22, handoff: 0.45, kyc: 0.8, opened: 0.6, activated: 0.55 } as const;

// Partner mix of handoffs (assumption), and the CPA each partner is paid per payable event (assumption, DB seed).
const PARTNER_MIX = [
  { id: "peepal-invest", name: "Peepal Invest", category: "investing", share: 0.45, cpa: 800, payout: "activated" },
  { id: "nilgiri-markets", name: "Nilgiri Markets", category: "investing", share: 0.35, cpa: 800, payout: "activated" },
  { id: "tulsi-bank", name: "Tulsi Bank", category: "credit_card", share: 0.2, cpa: 1100, payout: "card_approved" },
] as const;

/** Builds the synthetic overview for the last 30 days. Pure and deterministic for a given seed. */
export function syntheticCohort(seed = COHORT_SEED, now = new Date("2026-12-12T00:00:00Z")): EngineOverview {
  const rand = mulberry32(seed);
  const audience = { stage: {} as Record<string, number>, goal: {} as Record<string, number>, income: {} as Record<string, number> };
  const lessonCounts: Record<string, number> = Object.fromEntries(LESSON_IDS.map((id) => [id, 0]));
  let lessonsCompleted = 0;
  let accuracySum = 0;
  let ready = 0;

  for (let i = 0; i < COHORT_SIZE; i++) {
    const stage = pick(rand, STAGE);
    const goal = pick(rand, GOAL);
    const income = pick(rand, INCOME);
    audience.stage[stage] = (audience.stage[stage] ?? 0) + 1;
    audience.goal[goal] = (audience.goal[goal] ?? 0) + 1;
    audience.income[income] = (audience.income[income] ?? 0) + 1;

    const readiness = Math.round(40 + rand() * 60);
    if (readiness >= 80) ready += 1;
    const done = Math.floor(rand() * 4);
    lessonsCompleted += done;
    for (let l = 0; l < done; l++) {
      lessonCounts[LESSON_IDS[Math.floor(rand() * LESSON_IDS.length)]] += 1;
    }
    accuracySum += 0.55 + rand() * 0.4;

  }

  // Exactly the spec's share of learners qualify, so the count does not drift with the random draws.
  const qualified = Math.round(COHORT_SIZE * RATE.qualified);
  const handed = Math.round(qualified * RATE.handoff);
  const kyc = Math.round(handed * RATE.kyc);
  const opened = Math.round(kyc * RATE.opened);
  const activated = Math.round(opened * RATE.activated);
  const funnel = { qualified, created: handed, handed_off: handed, kyc_started: kyc, account_opened: opened, activated };

  const by_partner: EnginePartner[] = PARTNER_MIX.map((p) => {
    const leads = Math.round(handed * p.share);
    const accountOpened = Math.round(opened * p.share);
    const activatedHere = Math.round(activated * p.share);
    const payable = p.payout === "activated" ? activatedHere : accountOpened;
    return {
      partner_id: p.id,
      name: p.name,
      category: p.category,
      payout_event: p.payout,
      leads,
      account_opened: accountOpened,
      activated: activatedHere,
      payable,
      cpa_inr: p.cpa,
      est_revenue_inr: payable * p.cpa,
    };
  });

  // Recent leads: deterministic refs and statuses. No names, no user ids, no income values.
  const recentRand = mulberry32(seed + 1);
  const statuses = ["handed_off", "kyc_started", "account_opened", "activated"] as const;
  const recent_leads: EngineLead[] = Array.from({ length: 20 }, (_, n) => {
    const ref = `FZ-${Array.from({ length: 8 }, () => CROCKFORD[Math.floor(recentRand() * 32)]).join("")}`;
    const partner = pick(recentRand, PARTNER_MIX.map((p) => [p.id, p.share * 100] as [string, number]));
    const status = statuses[Math.floor(recentRand() * statuses.length)];
    const minutesAgo = n * 137 + Math.floor(recentRand() * 90);
    return {
      ref_code: ref,
      partner_id: partner,
      status,
      readiness: Math.round(60 + recentRand() * 40),
      consented: true,
      created_at: new Date(now.getTime() - minutesAgo * 60_000).toISOString(),
    };
  });

  return {
    generated_at: now.toISOString(),
    window_days: 30,
    learners_active: COHORT_SIZE,
    lessons_completed: lessonsCompleted,
    avg_quiz_accuracy: Math.round((accuracySum / COHORT_SIZE) * 1000) / 1000,
    ready_for_investing: ready,
    funnel,
    by_partner,
    est_revenue_inr: by_partner.reduce((s, p) => s + p.est_revenue_inr, 0),
    audience,
    top_lessons: LESSON_IDS.map((id) => ({ lesson_id: id, completions: lessonCounts[id] })).sort((a, b) => b.completions - a.completions),
    recent_leads,
  };
}
