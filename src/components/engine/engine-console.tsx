"use client";

import { useEffect, useMemo, useState } from "react";
import { ForecastPanel } from "@/components/engine/forecast-panel";
import { DailyChart } from "@/components/engine/daily-chart";
import { stageRates, type Stage } from "@/lib/funnel-rates";

import {
  DEFAULT_FX_INR_PER_EUR,
  type EngineOverview,
  type EnginePartner,
  inrToEur,
  maskCount,
} from "@/lib/engine";
import { formatINR } from "@/lib/money";
import { isLocalMode } from "@/lib/lead-client";
import { syntheticCohort } from "@/lib/synthetic";
import { StarField } from "@/components/presenter/star-field";

const POLL_MS = 5000;
function revenueFor(partners: EnginePartner[], cpa: Record<string, number>): number {
  return partners.reduce((sum, p) => sum + p.payable * (cpa[p.partner_id] ?? p.cpa_inr), 0);
}

/** The console. Live numbers poll every five seconds while the tab is visible. The cohort is optional. */
export function EngineConsole() {
  const local = isLocalMode();
  const [live, setLive] = useState<{ window_days: 30; classification: "unclassified_demo"; learners_active: number | null; meaningful_actions: number | null; repeat_learners: number | null; sources: { direct: number; campus: number; community: number; unknown: number } | null; retention: Record<"d1" | "d7" | "d30", { eligible: number; returned: number } | null> } | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [includeCohort, setIncludeCohort] = useState(false);
  const [cpa, setCpa] = useState<Record<string, number>>({});
  const [fx, setFx] = useState(DEFAULT_FX_INR_PER_EUR);
  const [fxSource, setFxSource] = useState<string>("assumed rate, live rate not loaded");
  useEffect(() => {
    let active = true;
    fetch("/api/fx")
      .then((res) => (res.ok ? (res.json() as Promise<{ inrPerEur: number; date: string }>) : null))
      .then((rate) => {
        if (!active || !rate) return;
        setFx(rate.inrPerEur);
        setFxSource(`ECB reference rate, ${rate.date}`);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  const [showAssumptions, setShowAssumptions] = useState(false);

  // Cloud: poll the aggregates while the tab is visible.
  useEffect(() => {
    if (local) return;
    let cancelled = false;
    const load = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/engine/overview", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = (await res.json()) as { window_days: 30; classification: "unclassified_demo"; learners_active: number | null; meaningful_actions: number | null; repeat_learners: number | null; sources: { direct: number; campus: number; community: number; unknown: number } | null; retention: Record<"d1" | "d7" | "d30", { eligible: number; returned: number } | null> };
        if (!cancelled) {
          setLive(body);
          setLiveError(null);
        }
      } catch {
        if (!cancelled)
          { setLive(null); setLiveError("Observed demo data is unavailable while reporting is being updated."); }
      }
    };
    void load();
    const id = window.setInterval(() => void load(), POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [local]);

  const cohort = useMemo(() => syntheticCohort(), []);
  const merged = includeCohort ? cohort : null;
  const revenueInr = merged ? revenueFor(merged.by_partner, cpa) : 0;

  return (
    <main className="bg-engine isolate relative min-h-dvh px-6 pt-8 pb-16 text-white">
      <StarField base="bg-engine" className="-z-10" />
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-lime-500 text-[13px] font-semibold uppercase tracking-wide">Customer intelligence (demo)</p>
          <h1 className="font-display text-4xl uppercase">Finanz Engine · <span className="text-lime-500">India</span></h1>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="rounded-full border border-white/20 px-3 py-1">
            {includeCohort ? "Simulated cohort" : local ? "Local demo data" : "Observed demo data"}
          </span>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={includeCohort}
              onChange={(e) => setIncludeCohort(e.target.checked)}
              className="accent-lime-500"
            />
            Show simulated cohort (n=2,000)
          </label>
        </div>
      </header>
      {!includeCohort && (
        <p className="mt-2 flex items-center gap-2 text-xs text-white/70">
          <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-lime-400" />
          Live · updates every 5 s
        </p>
      )}

      <p className="mt-3 flex items-center gap-2 text-sm text-white/80" role="status">
        <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-lime-500" />
        {includeCohort ? "Illustrative simulation" : live ? `Updated every ${POLL_MS / 1000} s` : "Observed data unavailable"}
      </p>
      {liveError && (
        <p className="mt-2 rounded-lg bg-amber-100 p-3 text-sm text-amber-900">{liveError}</p>
      )}
      {includeCohort && (
        <p className="mt-2 text-xs text-white/60">Synthetic data for illustration.</p>
      )}

      <ForecastPanel />

      {!merged ? (
        live ? <section className="mt-8 space-y-3" aria-label="Observed demo learning">
          <h2 className="text-lime-500 text-[13px] font-semibold uppercase tracking-wide">Unclassified demo activity</h2>
          <p className="text-sm text-white/70">New learning activity events only, over 30 India calendar dates including today. This includes demo or test activity and is not evidence of consumer adoption. Small counts are withheld.</p>
          <div className="grid grid-cols-2 gap-3"><Kpi label="Learners active" value={live.learners_active === null ? "Withheld" : live.learners_active.toLocaleString("en-IN")} /><Kpi label="Meaningful actions" value={live.meaningful_actions === null ? "Withheld" : live.meaningful_actions.toLocaleString("en-IN")} /><Kpi label="Active on two days" value={live.repeat_learners === null ? "Withheld" : live.repeat_learners.toLocaleString("en-IN")} />{(["d1", "d7", "d30"] as const).map((day) => { const cohort = live.retention[day]; return <Kpi key={day} label={`${day.toUpperCase()} exact-day retention`} value={cohort ? `${Math.round(100 * cohort.returned / cohort.eligible)}%` : "Withheld"} sub={cohort ? `${cohort.returned} of ${cohort.eligible} mature learners` : "Small or immature cohorts"} />; })}</div>
          <p className="text-sm text-white/70">Link source is self-reported and unverified. {live.sources ? `Direct ${live.sources.direct}, campus ${live.sources.campus}, community ${live.sources.community}, unknown ${live.sources.unknown}.` : "Source counts withheld for privacy."}</p><p className="text-sm text-white/70">No verified partner receipts are recorded in this demonstration.</p>
        </section> : <p className="mt-10 text-white/70">Observed demo data is unavailable. Select the simulated cohort to explore illustrative numbers.</p>
      ) : (
        <>
          <section aria-label="Key numbers" className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi label="Active learners (30d)" value={maskCount(merged.learners_active)} />
            <Kpi label="Lessons completed" value={maskCount(merged.lessons_completed)} />
            <Kpi
              label="Quiz accuracy"
              value={
                merged.avg_quiz_accuracy ? `${Math.round(merged.avg_quiz_accuracy * 100)}%` : "–"
              }
            />
            <Kpi label="Qualified leads" value={maskCount(merged.funnel.qualified)} />
            <Kpi label="Accounts opened" value={maskCount(merged.funnel.account_opened)} />
            <Kpi label="Activated" value={maskCount(merged.funnel.activated)} />
            <Kpi
              label="Est. partner revenue"
              value={formatINR(revenueInr)}
              sub={`≈ €${inrToEur(revenueInr, fx).toLocaleString("en-IN")} at ₹${fx.toFixed(2)} to €1 (${fxSource})`}
            />
            <Kpi label="Confirmed partner receipts" value="₹0" sub="No real partner payments in this demonstration" />
          </section>

          <section aria-labelledby="funnel-h" className="mt-10">
            <h2 id="funnel-h" className="text-lime-500 text-[13px] font-semibold uppercase tracking-wide">
              Funnel
            </h2>
            <Funnel overview={merged} />
          </section>

          <section aria-labelledby="audience-h" className="mt-10">
            <h2 id="audience-h" className="text-lime-500 text-[13px] font-semibold uppercase tracking-wide">
              Audience
            </h2>
            <div className="mt-3">
              <DailyChart />
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              <Breakdown title="Stage" data={merged.audience.stage} labels={STAGE_LABEL} />
              <Breakdown title="Goal" data={merged.audience.goal} labels={GOAL_LABEL} />
              <Breakdown
                title="Income band"
                data={merged.audience.income}
                labels={INCOME_LABEL}
                note="Shown in aggregate only. Never shared with a partner."
              />
            </div>
          </section>



          <section aria-labelledby="assume-h" className="mt-10">
            <button
              type="button"
              onClick={() => setShowAssumptions((v) => !v)}
              aria-expanded={showAssumptions}
              className="rounded-full border border-white/30 px-4 py-2 text-sm"
            >
              {showAssumptions ? "Hide assumptions" : "Assumptions"}
            </button>
            <h2 id="assume-h" className="sr-only">
              Assumptions
            </h2>
            {showAssumptions && (
              <div className="rounded-card mt-4 space-y-4 border border-engine-line bg-engine-card p-5 text-sm">
                {merged.by_partner.map((p) => (
                  <label key={p.partner_id} className="flex items-center justify-between gap-4">
                    <span>{p.name} CPA (₹)</span>
                    <input
                      type="number"
                      min={0}
                      value={cpa[p.partner_id] ?? p.cpa_inr}
                      onChange={(e) =>
                        setCpa({ ...cpa, [p.partner_id]: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="text-forest-900 w-32 rounded bg-white px-2 py-1"
                    />
                  </label>
                ))}
                <label className="flex items-center justify-between gap-4">
                  <span>₹ per € (assumption)</span>
                  <input
                    type="number"
                    min={1}
                    value={fx}
                    onChange={(e) => setFx(Math.max(1, Number(e.target.value) || 1))}
                    className="text-forest-900 w-32 rounded bg-white px-2 py-1"
                  />
                </label>
                <ul className="list-disc space-y-1 pl-5 text-white/80">
                  <li>
                    Investing CPA ₹800 is a demo assumption, not a market rate. Finanz would set it
                    from its own partner contracts.
                  </li>
                  <li>
                    Card CPA ₹1,100 is a demo assumption, not a market rate. The real figure comes
                    from the partner contract.
                  </li>
                  <li>
                    A partner and Indian counsel must review the applicable referral structure before launch. The August 2024 NSE circular was held in abeyance in January 2025.
                  </li>
                  <li>
                    The euro figure uses the rate above. It is an assumption, not a live rate.
                  </li>
                </ul>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-card border border-engine-line bg-engine-card p-4">
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-xs text-white/70">{label}</div>
      {sub && <div className="text-xs text-white/50">{sub}</div>}
    </div>
  );
}

function Funnel({ overview }: { overview: EngineOverview }) {
  // Learners are people. Everything after them counts requests (applications), so no percentage crosses units.
  const stages: Stage[] = [
    { label: "Learners", unit: "people", count: overview.learners_active < 0 ? null : overview.learners_active },
    { label: "Qualified requests", unit: "applications", count: overview.funnel.qualified < 0 ? null : overview.funnel.qualified },
    { label: "Handoffs", unit: "applications", count: overview.funnel.handed_off < 0 ? null : overview.funnel.handed_off },
    { label: "KYC started", unit: "applications", count: overview.funnel.kyc_started < 0 ? null : overview.funnel.kyc_started },
    { label: "Accounts opened", unit: "applications", count: overview.funnel.account_opened < 0 ? null : overview.funnel.account_opened },
    { label: "Activated", unit: "applications", count: overview.funnel.activated < 0 ? null : overview.funnel.activated },
  ];
  const steps: [string, number][] = stages.map((st) => [st.label, st.count ?? -1]);
  const rates = stageRates(stages);
  const top = Math.max(1, overview.learners_active);
  return (
    <ol className="mt-3 space-y-2">
      {steps.map(([label, value], i) => {
        const conv = rates[i];
        return (
          <li key={label} className="grid grid-cols-[10rem_1fr_auto] items-center gap-3 text-sm">
            <span className="text-white/80">{label}</span>
            <div className="h-3 rounded-full bg-white/10">
              <div
                className="h-3 rounded-full bg-lime-500"
                style={{ width: `${value < 0 ? 0 : Math.round((value / top) * 100)}%` }}
              />
            </div>
            <span className="text-white/80 tabular-nums">
              {maskCount(value)}
              {conv !== null ? ` · ${conv}%` : ""}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

const STAGE_LABEL: Record<string, string> = {
  student: "Student",
  first_job: "First job",
  experienced: "Experienced",
  self_employed: "Self-employed",
};
const GOAL_LABEL: Record<string, string> = {
  first_sip: "First SIP",
  emergency_fund: "Emergency fund",
  credit_score: "Credit score",
  payday_gap: "Payday gap",
  salary_slip: "Salary slip",
};
const INCOME_LABEL: Record<string, string> = {
  lt_25k: "Under ₹25k",
  "25k_50k": "₹25k–50k",
  "50k_1l": "₹50k–1 lakh",
  gt_1l: "Over ₹1 lakh",
  undisclosed: "Not shared",
};

function Breakdown({
  title,
  data,
  note,
  labels,
}: {
  title: string;
  data: Record<string, number>;
  note?: string;
  labels?: Record<string, string>;
}) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const total = Math.max(
    1,
    entries.reduce((s, [, v]) => s + Math.max(0, v), 0),
  );
  return (
    <div>
      <h3 className="text-sm font-semibold text-white/80">{title}</h3>
      <ul className="mt-2 space-y-1.5 text-xs">
        {entries.map(([k, v]) => (
          <li key={k} className="grid grid-cols-[7rem_1fr_3rem] items-center gap-2">
            <span className="text-white/70">{labels?.[k] ?? k}</span>
            <div className="h-2 rounded-full bg-white/10">
              <div
                className="h-2 rounded-full bg-lime-400/80"
                style={{ width: `${Math.round((Math.max(0, v) / total) * 100)}%` }}
              />
            </div>
            <span className="text-right tabular-nums">{maskCount(v)}</span>
          </li>
        ))}
      </ul>
      {note && <p className="mt-2 text-xs text-white/50">{note}</p>}
    </div>
  );
}
