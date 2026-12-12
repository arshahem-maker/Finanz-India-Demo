// Finanz Engine console: types, the cohort merge, and the k-anonymity rule (MASTER_PROMPT §8.12, §6.2).
// Pure functions only. The console never receives or shows names, phone numbers, user ids or income values.

export interface EngineFunnel {
  qualified: number;
  created: number;
  handed_off: number;
  kyc_started: number;
  account_opened: number;
  activated: number;
}

export interface EnginePartner {
  partner_id: string;
  name: string;
  category: "investing" | "credit_card";
  payout_event: "activated" | "account_opened" | "card_approved";
  leads: number;
  account_opened: number;
  activated: number;
  payable: number;
  cpa_inr: number;
  est_revenue_inr: number;
}

export interface EngineLead {
  ref_code: string;
  partner_id: string;
  status: string;
  readiness: number;
  consented: boolean;
  created_at: string;
}

/** The shape `engine_overview(p_days)` returns (MASTER_PROMPT §6.2). Counts under 5 come back as -1. */
export interface EngineOverview {
  generated_at: string;
  window_days: number;
  learners_active: number;
  lessons_completed: number;
  avg_quiz_accuracy: number; // 0-1
  ready_for_investing: number;
  funnel: EngineFunnel;
  by_partner: EnginePartner[];
  est_revenue_inr: number;
  audience: { stage: Record<string, number>; goal: Record<string, number>; income: Record<string, number> };
  top_lessons: { lesson_id: string; completions: number }[];
  recent_leads: EngineLead[];
}

export const DEFAULT_FX_INR_PER_EUR = 101; // assumption, not a rate (ECB reference was ~₹100.95 on 2 Dec 2026)

/** A count under the k-anonymity floor shows as "<5" rather than an exact small number. */
export function maskCount(value: number): string {
  return value < 0 || value < 5 ? "<5" : value.toLocaleString("en-IN");
}

export function inrToEur(inr: number, fx = DEFAULT_FX_INR_PER_EUR): number {
  return fx > 0 ? Math.round(inr / fx) : 0;
}

/**
 * Adds the synthetic cohort to the live numbers when the toggle is on. Live counts come first, so a
 * live lead is never hidden by the cohort. Revenue is recomputed from payable events and CPA.
 */
export function mergeOverview(live: EngineOverview, cohort: EngineOverview, includeCohort: boolean): EngineOverview {
  if (!includeCohort) return live;
  // A suppressed live count (-1, under five) is small by definition, so it adds nothing to a total.
  const add = (a: number, b: number) => Math.max(a, 0) + Math.max(b, 0);
  const funnel = Object.fromEntries(
    (Object.keys(live.funnel) as (keyof EngineFunnel)[]).map((k) => [k, add(live.funnel[k], cohort.funnel[k])]),
  ) as unknown as EngineFunnel;

  // Every partner from either side. A partner that only the cohort has (no live leads on this device yet)
  // still counts toward revenue.
  const ids = [...new Set([...live.by_partner, ...cohort.by_partner].map((p) => p.partner_id))];
  const partners = ids.map((id) => {
    const p = live.by_partner.find((x) => x.partner_id === id);
    const c = cohort.by_partner.find((x) => x.partner_id === id);
    const base = p ?? c!;
    const payable = add(p?.payable ?? 0, c?.payable ?? 0);
    return {
      ...base,
      leads: add(p?.leads ?? 0, c?.leads ?? 0),
      account_opened: add(p?.account_opened ?? 0, c?.account_opened ?? 0),
      activated: add(p?.activated ?? 0, c?.activated ?? 0),
      payable,
      est_revenue_inr: payable * base.cpa_inr,
    };
  });

  const sumBy = (a: Record<string, number>, b: Record<string, number>) => {
    const out: Record<string, number> = { ...a };
    for (const [k, v] of Object.entries(b)) out[k] = add(out[k] ?? 0, v);
    return out;
  };

  return {
    ...live,
    learners_active: add(live.learners_active, cohort.learners_active),
    lessons_completed: add(live.lessons_completed, cohort.lessons_completed),
    ready_for_investing: add(live.ready_for_investing, cohort.ready_for_investing),
    avg_quiz_accuracy: cohort.avg_quiz_accuracy,
    funnel,
    by_partner: partners,
    est_revenue_inr: partners.reduce((sum, p) => sum + p.est_revenue_inr, 0),
    audience: {
      stage: sumBy(live.audience.stage, cohort.audience.stage),
      goal: sumBy(live.audience.goal, cohort.audience.goal),
      income: sumBy(live.audience.income, cohort.audience.income),
    },
    top_lessons: Object.entries(
      [...live.top_lessons, ...cohort.top_lessons].reduce<Record<string, number>>(
        (acc, l) => ({ ...acc, [l.lesson_id]: add(acc[l.lesson_id] ?? 0, l.completions) }),
        {},
      ),
    )
      .map(([lesson_id, completions]) => ({ lesson_id, completions }))
      .sort((a, b) => b.completions - a.completions),
    recent_leads: [...live.recent_leads, ...cohort.recent_leads].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 20),
  };
}

/** The leads on this device, shaped for the console. Used in local demo mode, where there is no database. */
export interface DeviceLead {
  ref: string;
  partnerId: string;
  status: string;
  consented: boolean;
  readiness: number;
  createdAt: string;
  events: { to: string }[];
}

/** Builds live counts from the device leads. Each lead counts in every stage it has reached. */
export function liveFromLeads(leads: DeviceLead[], partnerNames: Record<string, string>, generatedAt: string): EngineOverview {
  const reached = (lead: DeviceLead, stage: string) =>
    lead.events.some((e) => e.to === stage) || lead.status === stage;
  const funnel: EngineFunnel = {
    qualified: leads.length,
    created: leads.filter((l) => reached(l, "created")).length,
    handed_off: leads.filter((l) => reached(l, "handed_off")).length,
    kyc_started: leads.filter((l) => reached(l, "kyc_started")).length,
    account_opened: leads.filter((l) => reached(l, "account_opened")).length,
    activated: leads.filter((l) => reached(l, "activated")).length,
  };
  const partnerIds = [...new Set(leads.map((l) => l.partnerId))];
  const by_partner: EnginePartner[] = partnerIds.map((id) => {
    const here = leads.filter((l) => l.partnerId === id);
    const category = id === "tulsi-bank" ? "credit_card" : "investing";
    const payout = category === "credit_card" ? "card_approved" : "activated";
    const activated = here.filter((l) => reached(l, "activated")).length;
    const opened = here.filter((l) => reached(l, "account_opened")).length;
    const payable = payout === "activated" ? activated : opened;
    const cpa = category === "credit_card" ? 1100 : 800;
    return {
      partner_id: id,
      name: partnerNames[id] ?? id,
      category,
      payout_event: payout,
      leads: here.length,
      account_opened: opened,
      activated,
      payable,
      cpa_inr: cpa,
      est_revenue_inr: payable * cpa,
    };
  });
  return {
    generated_at: generatedAt,
    window_days: 30,
    learners_active: 1,
    lessons_completed: 0,
    avg_quiz_accuracy: 0,
    ready_for_investing: leads.filter((l) => l.readiness >= 80).length,
    funnel,
    by_partner,
    est_revenue_inr: by_partner.reduce((s, p) => s + p.est_revenue_inr, 0),
    audience: { stage: {}, goal: {}, income: {} },
    top_lessons: [],
    recent_leads: leads
      .map((l) => ({ ref_code: l.ref, partner_id: l.partnerId, status: l.status, readiness: l.readiness, consented: l.consented, created_at: l.createdAt }))
      .slice(0, 20),
  };
}
