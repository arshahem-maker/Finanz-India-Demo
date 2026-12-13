"use client";

import { useState } from "react";
import { acquisition, acquisitionSummary, forecast, FORECAST_SCENARIOS, summarizeForecast, type ForecastInputs } from "@/lib/forecast";
import { formatINR } from "@/lib/money";

type Scenario = keyof typeof FORECAST_SCENARIOS;
type Scalar = Exclude<keyof ForecastInputs, "initialNew" | "streams">;
const fields: { key: Scalar; label: string; max?: number; step?: number }[] = [
  { key: "growth", label: "Monthly new-user growth (fraction)", max: 1, step: .01 },
  { key: "retention", label: "Monthly retention (fraction)", max: 1, step: .01 },
  { key: "sponsorStart", label: "Sponsorship start month (13 = none)", max: 13 },
  { key: "sponsorUnits", label: "Sponsor packages per month" },
  { key: "sponsorPrice", label: "Price per package (₹)" },
  { key: "referralStart", label: "Referral start month (13 = none)", max: 13 },
  { key: "payout", label: "Payout per eligible activation (₹)" },
  { key: "payableRate", label: "Payable share of referrals (fraction)", max: 1, step: .01 },
  { key: "monthlyCost", label: "Fixed monthly costs (₹)" },
  { key: "variableCost", label: "Variable cost per active (₹)" },
  { key: "reviewCost", label: "First-month review cost (₹)" },
  { key: "reversalRate", label: "Referral reversal rate (fraction)", max: 1, step: .01 },
];

export function ForecastPanel() {
  const [scenario, setScenario] = useState<Scenario>("base");
  const [inputs, setInputs] = useState<ForecastInputs>(FORECAST_SCENARIOS.base);
  const rows = forecast(inputs);
  const lowCash = Math.min(0, ...rows.map((row) => row.cash));
  const firstPositive = rows.find((row) => row.net > 0)?.month;
  const summary = summarizeForecast(rows);
  const streams = inputs.streams ?? { sponsor: true, referral: true };
  const baseAcquisition = acquisitionSummary(Math.round(acquisition(20, 1000, .2, .65, 4, 10000, .12, .6, .1)));
  return <details className="mt-10 rounded-xl bg-white/5 p-5">
    <summary className="cursor-pointer font-semibold text-lime-300">12-month illustrative forecast</summary>
    <p className="mt-3 text-sm text-white/75">All inputs are assumptions, not partner quotes or observed results. Cash assumes settlement one month after earning. Cards are excluded. Values are rounded for display.</p>
    <label className="mt-4 block text-sm">Scenario
      <select value={scenario} onChange={(e) => { const name = e.target.value as Scenario; setScenario(name); setInputs(FORECAST_SCENARIOS[name]); }} className="text-forest-900 ml-2 rounded bg-white p-2">
        <option value="downside">Downside</option><option value="base">Base</option><option value="upside">Upside</option>
      </select>
    </label>
    <fieldset className="mt-4 flex flex-wrap gap-4 text-sm">
      <legend className="mb-2">Streams in this scenario</legend>
      <label className="flex items-center gap-2"><input type="checkbox" checked={streams.sponsor} onChange={(e) => setInputs({ ...inputs, streams: { ...streams, sponsor: e.target.checked } })} />Sponsored education</label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={streams.referral} onChange={(e) => setInputs({ ...inputs, streams: { ...streams, referral: e.target.checked } })} />Approved activations</label>
    </fieldset>
    <dl className="mt-4 grid gap-2 text-sm md:grid-cols-2">
      <div><dt className="text-white/70">Month 12 result</dt><dd className="tabular-nums">{formatINR(summary.m12Net)}</dd></div>
      <div><dt className="text-white/70">Funding need (deepest cash position)</dt><dd className="tabular-nums">{formatINR(summary.fundingNeed)}</dd></div>
      <div><dt className="text-white/70">Break-even</dt><dd>{summary.breakEven}</dd></div>
      <div><dt className="text-white/70">Cost per paid activation</dt><dd className="tabular-nums">{summary.costPerPaidActivation === null ? "Not available" : formatINR(summary.costPerPaidActivation)}</dd></div>
    </dl>
    <div className="mt-4 grid gap-3 md:grid-cols-2">
      {inputs.initialNew.map((value, i) => <label key={i} className="flex items-center justify-between gap-3 text-sm">New learners month {i + 1}<input type="number" min="0" value={value} onChange={(e) => { const next = [...inputs.initialNew] as [number, number, number]; next[i] = Math.max(0, Number(e.target.value) || 0); setInputs({ ...inputs, initialNew: next }); }} className="text-forest-900 w-28 rounded bg-white p-1" /></label>)}
      {fields.map(({ key, label, max, step }) => <label key={key} className="flex items-center justify-between gap-3 text-sm">{label}<input type="number" min="0" max={max} step={step ?? 1} value={inputs[key]} onChange={(e) => setInputs({ ...inputs, [key]: Math.min(max ?? 1e9, Math.max(0, Number(e.target.value) || 0)) })} className="text-forest-900 w-28 rounded bg-white p-1" /></label>)}
    </div>
    <p className="mt-4 text-sm">Assumed funnel from newly activated learners only: 40% addressable × 25% complete a path × 18% express interest × 60% referred × payable share. Reversals reduce earned referral revenue. No reactivation is assumed.</p>
    <p className="mt-2 text-sm">Estimated funding need {formatINR(-lowCash)} · First positive monthly result {firstPositive ? `month ${firstPositive}` : "none in 12 months"} · Confirmed receipts ₹0</p>
    <div className="mt-4 overflow-x-auto"><table className="w-full text-right text-xs"><thead><tr>{["Month", "New", "Active", "Sponsor", "Referral gross", "Reversals", "Earned", "Cash received", "Costs", "Net", "Cash balance"].map((x) => <th className="whitespace-nowrap p-2" key={x}>{x}</th>)}</tr></thead><tbody>
      {rows.map((r) => <tr key={r.month} className="border-t border-white/10">{[r.month, Math.round(r.newUsers), Math.round(r.active), formatINR(r.sponsor), formatINR(r.grossReferral), formatINR(r.reversal), formatINR(r.earned), formatINR(r.receipts), formatINR(r.costs), formatINR(r.net), formatINR(r.cash)].map((value, i) => <td className="whitespace-nowrap p-2" key={i}>{value}</td>)}</tr>)}
    </tbody></table></div>
    <p className="mt-4 text-sm">Day-90 organic reach model: base {Math.round(acquisition(20, 1000, .2, .65, 4, 10000, .12, .6, .1)).toLocaleString("en-IN")} active learners; stretch {Math.round(acquisition(30, 1500, .22, .7, 6, 12000, .14, .65, .15)).toLocaleString("en-IN")}. Assumes ₹0 paid media and ₹1,12,000 acquisition labour in the base case. These are hypothetical delivered placements and conversion rates.</p>
    <p className="mt-2 text-sm">Base case against the 10,000 target: {baseAcquisition.meetsTarget ? "meets it" : `misses it by ${Math.abs(baseAcquisition.gap).toLocaleString("en-IN")} learners`}. Labour cost per active learner: ₹{baseAcquisition.costPerActiveInr?.toFixed(2)}.</p>
  </details>;
}
