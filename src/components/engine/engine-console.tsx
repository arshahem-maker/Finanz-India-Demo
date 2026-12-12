"use client";

import { useEffect, useMemo, useState } from "react";
import { DailyChart } from "@/components/engine/daily-chart";

import { PARTNERS } from "@/content/offers";
import {
  DEFAULT_FX_INR_PER_EUR,
  type EngineOverview,
  type EnginePartner,
  inrToEur,
  liveFromLeads,
  maskCount,
  mergeOverview,
} from "@/lib/engine";
import { formatINR } from "@/lib/money";
import { isLocalMode } from "@/lib/lead-client";
import { useAppStore } from "@/lib/store/app-store";
import { syntheticCohort } from "@/lib/synthetic";

const POLL_MS = 5000;
const STATUS_LABEL: Record<string, string> = {
  created: "Created",
  handed_off: "Handed off",
  kyc_started: "KYC started",
  account_opened: "Account opened",
  activated: "Activated",
  abandoned: "Abandoned",
  rejected: "Rejected",
};
const IST = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

function revenueFor(partners: EnginePartner[], cpa: Record<string, number>): number {
  return partners.reduce((sum, p) => sum + p.payable * (cpa[p.partner_id] ?? p.cpa_inr), 0);
}

/** The console. Live numbers poll every five seconds while the tab is visible. The cohort is optional. */
export function EngineConsole() {
  const local = isLocalMode();
  const deviceLeads = useAppStore((s) => s.leads);
  const [live, setLive] = useState<EngineOverview | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [includeCohort, setIncludeCohort] = useState(true);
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
        const body = (await res.json()) as EngineOverview;
        if (!cancelled) {
          setLive(body);
          setLiveError(null);
        }
      } catch {
        if (!cancelled)
          setLiveError("Live data is unavailable right now. Showing the synthetic cohort only.");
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
  // Every partner here is fictional, so the console says so next to the name.
  const partnerNames = useMemo(
    () => Object.fromEntries(Object.values(PARTNERS).map((p) => [p.id, `${p.name} (fictional)`])),
    [],
  );
  const deviceOverview = useMemo(() => {
    const leads = Object.values(deviceLeads).map((l) => ({
      ref: l.ref,
      partnerId: l.partnerId,
      status: l.status,
      consented: l.consent.granted,
      readiness: 0,
      createdAt: l.createdAt,
      events: l.events.map((e) => ({ to: e.to })),
    }));
    return liveFromLeads(leads, partnerNames, new Date(0).toISOString());
  }, [deviceLeads, partnerNames]);

  const base = local ? deviceOverview : live;
  const merged = base ? mergeOverview(base, cohort, includeCohort) : null;
  const revenueInr = merged ? revenueFor(merged.by_partner, cpa) : 0;

  return (
    <main className="bg-forest-900 min-h-dvh px-6 pt-8 pb-16 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-lime-500 uppercase">Finanz Engine · India</h1>
          <p className="text-sm text-white/70">Customer Intelligence (demo)</p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="rounded-full border border-white/20 px-3 py-1">
            {local ? "Local demo data" : "Cloud data"}
          </span>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={includeCohort}
              onChange={(e) => setIncludeCohort(e.target.checked)}
              className="accent-lime-500"
            />
            Include synthetic cohort (n=2,000)
          </label>
        </div>
      </header>

      <p className="mt-3 flex items-center gap-2 text-sm text-white/80" role="status">
        <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-lime-500" />
        {local ? "Live from this device" : `Live · updates every ${POLL_MS / 1000} s`}
      </p>
      {liveError && (
        <p className="mt-2 rounded-lg bg-amber-100 p-3 text-sm text-amber-900">{liveError}</p>
      )}
      {includeCohort && (
        <p className="mt-2 text-xs text-white/60">Synthetic data for illustration.</p>
      )}

      {!merged ? (
        <p className="mt-10 text-white/70">Loading…</p>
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
            <Kpi label="Ready for investing (≥80%)" value={maskCount(merged.ready_for_investing)} />
          </section>

          <section aria-labelledby="funnel-h" className="mt-10">
            <h2 id="funnel-h" className="font-semibold text-lime-300">
              Funnel
            </h2>
            <Funnel overview={merged} />
          </section>

          <section aria-labelledby="audience-h" className="mt-10">
            <h2 id="audience-h" className="font-semibold text-lime-300">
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

          <section aria-labelledby="leads-h" className="mt-10">
            <h2 id="leads-h" className="font-semibold text-lime-300">
              Leads
            </h2>
            <p className="text-xs text-white/60">
              Reference codes only. No names, phone numbers or user ids.
            </p>
            <div
              className="mt-3 overflow-x-auto"
              tabIndex={0}
              role="region"
              aria-label="Leads table"
            >
              <table className="w-full text-left text-sm">
                <thead className="text-white/60">
                  <tr>
                    <th scope="col" className="py-2">
                      Ref
                    </th>
                    <th scope="col">Partner</th>
                    <th scope="col">Status</th>
                    <th scope="col">Readiness</th>
                    <th scope="col">Shared</th>
                    <th scope="col">Created (IST)</th>
                  </tr>
                </thead>
                <tbody>
                  {merged.recent_leads.map((lead) => (
                    <tr key={lead.ref_code} className="border-t border-white/10">
                      <td className="py-2 font-mono">{lead.ref_code}</td>
                      <td>{partnerNames[lead.partner_id] ?? lead.partner_id}</td>
                      <td>
                        <span className="rounded-full bg-white/10 px-2 py-0.5">
                          {STATUS_LABEL[lead.status] ?? lead.status}
                        </span>
                      </td>
                      <td>{lead.readiness ? `${lead.readiness}%` : "–"}</td>
                      <td>{lead.consented ? "Profile" : "Nothing"}</td>
                      <td>
                        {lead.created_at && lead.created_at !== new Date(0).toISOString()
                          ? IST.format(new Date(lead.created_at))
                          : "–"}
                      </td>
                    </tr>
                  ))}
                  {merged.recent_leads.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-4 text-white/60">
                        No leads yet. Make one in the journey and it appears here.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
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
              <div className="rounded-card mt-4 space-y-4 bg-white/5 p-5 text-sm">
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
                    In production Finanz would onboard as an exchange-approved Authorised Person, or
                    use a compliant partner structure for broker referrals (NSE clarification, Aug
                    2024).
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
    <div className="rounded-card bg-white/5 p-4">
      <div className="font-display text-2xl text-white">{value}</div>
      <div className="text-xs text-white/70">{label}</div>
      {sub && <div className="text-xs text-white/50">{sub}</div>}
    </div>
  );
}

function Funnel({ overview }: { overview: EngineOverview }) {
  const steps: [string, number][] = [
    ["Learners", overview.learners_active],
    ["Qualified", overview.funnel.qualified],
    ["Handoffs", overview.funnel.handed_off],
    ["KYC started", overview.funnel.kyc_started],
    ["Accounts opened", overview.funnel.account_opened],
    ["Activated", overview.funnel.activated],
  ];
  const top = Math.max(1, overview.learners_active);
  return (
    <ol className="mt-3 space-y-2">
      {steps.map(([label, value], i) => {
        const prev = i === 0 ? null : steps[i - 1][1];
        const conv = prev && prev > 0 && value >= 0 ? Math.round((value / prev) * 100) : null;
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
              {conv !== null && i > 0 ? ` · ${conv}%` : ""}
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
