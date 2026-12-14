"use client";

import { useState } from "react";

import { ctcToMonthlyInHand, expenseComparison, payoffPlan } from "@/lib/illustrations";
import { formatINR, inrWords } from "@/lib/money";
import { monthsCovered } from "@/lib/tools";
import { adjustSplit, amountsFor, BUCKETS, type BucketId, PRESETS, type Split } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** Every number on these cards is an illustration with the assumption shown beside it. */
function Range({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
}) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between">
        <span>{label}</span>
        <span className="font-semibold tabular-nums">{format(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="mt-2 w-full accent-lime-500"
      />
    </label>
  );
}

function Pair({
  label,
  value,
  max,
  tone,
}: {
  label: string;
  value: number;
  max: number;
  tone: string;
}) {
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-semibold tabular-nums">{formatINR(value)}</span>
      </div>
      <div className="mt-1 h-2.5 w-full rounded-full bg-white/15">
        <div
          className={cn("h-2.5 rounded-full transition-[width] duration-300", tone)}
          style={{ width: `${Math.round((value / Math.max(max, 1)) * 100)}%` }}
        />
      </div>
    </div>
  );
}

export function ExpenseCard({ footnote }: { footnote: string }) {
  const [years, setYears] = useState(20);
  const r = expenseComparison({
    monthly: 2000,
    years,
    grossRate: 0.08,
    costLow: 0.003,
    costHigh: 0.01,
  });
  const max = Math.max(r.lowCostValue, r.highCostValue, 1);
  return (
    <div className="rounded-card space-y-4 border border-white/10 bg-forest-700 p-5 text-white">
      <Range
        label="Years"
        value={years}
        min={1}
        max={20}
        onChange={setYears}
        format={(v) => String(v)}
      />
      <Pair label="Yearly cost 0.3%" value={r.lowCostValue} max={max} tone="bg-lime-500" />
      <Pair label="Yearly cost 1.0%" value={r.highCostValue} max={max} tone="bg-white/50" />
      <p className="text-sm">
        The gap after {years} years: <span className="font-semibold">{formatINR(r.gap)}</span>{" "}
        {r.gap >= 100000 ? ` (${inrWords(r.gap)})` : null}
      </p>
      <p className="text-xs text-white/70">
        {footnote} Assumes ₹2,000 a month and 8% growth before costs. Illustration, not a
        prediction.
      </p>
    </div>
  );
}

export function PayoffCard({ footnote }: { footnote: string }) {
  const [payment, setPayment] = useState(1000);
  const plan = payoffPlan({ balance: 10_000, annualRate: 0.36, monthlyPayment: payment });
  return (
    <div className="rounded-card space-y-4 border border-white/10 bg-forest-700 p-5 text-white">
      <Range
        label="Monthly payment"
        value={payment}
        min={300}
        max={3000}
        step={100}
        onChange={setPayment}
        format={formatINR}
      />
      {plan ? (
        <p className="text-sm">
          Illustration: a ₹10,000 balance at 36% a year is cleared in{" "}
          <span className="font-semibold">{plan.months} months</span>, with about{" "}
          <span className="font-semibold">{formatINR(plan.interestPaid)}</span> of interest.
        </p>
      ) : (
        <p className="text-sm">
          At this payment the balance never falls, because interest is larger than the payment.
        </p>
      )}
      <p className="text-xs text-white/70">
        {footnote} Assumes 36% a year interest, a common rate on card balances. Check your
        statement.
      </p>
    </div>
  );
}

export function CtcCard({ footnote }: { footnote: string }) {
  const [ctc, setCtc] = useState(600_000);
  const r = ctcToMonthlyInHand(ctc);
  return (
    <div className="rounded-card space-y-4 border border-white/10 bg-forest-700 p-5 text-white">
      <Range
        label="Yearly CTC"
        value={ctc}
        min={300_000}
        max={2_400_000}
        step={50_000}
        onChange={setCtc}
        format={(v) => `${formatINR(v)}`}
      />
      <Pair label="Monthly CTC" value={r.monthlyCtc} max={r.monthlyCtc} tone="bg-white/50" />
      <Pair
        label="Paid to you each month, before tax"
        value={r.takeHomeBeforeTax}
        max={r.monthlyCtc}
        tone="bg-lime-500"
      />
      <p className="text-xs text-white/70">
        {footnote} Assumes basic pay is 40% of CTC and PF is 12% of basic on both sides. Tax and
        other deductions are not modelled.
      </p>
    </div>
  );
}

export function EmergencyCard({ footnote }: { footnote: string }) {
  const [expenses, setExpenses] = useState(30_000);
  const [savings, setSavings] = useState(60_000);
  const months = monthsCovered(savings, expenses);
  return (
    <div className="rounded-card space-y-4 border border-white/10 bg-forest-700 p-5 text-white">
      <Range
        label="Essentials per month"
        value={expenses}
        min={10_000}
        max={100_000}
        step={1000}
        onChange={setExpenses}
        format={formatINR}
      />
      <Range
        label="Savings set aside"
        value={savings}
        min={0}
        max={600_000}
        step={5000}
        onChange={setSavings}
        format={formatINR}
      />
      <p className="text-sm">
        That covers <span className="font-semibold">{months} months</span> of essentials. Target: 3
        to 6 months.
      </p>
      <p className="text-xs text-white/70">{footnote}</p>
    </div>
  );
}

export function SplitterCard({ footnote }: { footnote: string }) {
  const [takeHome, setTakeHome] = useState(50_000);
  const [split, setSplit] = useState<Split>(PRESETS["india-starter"].split);
  const amounts = amountsFor(takeHome, split);
  const labels: Record<BucketId, string> = {
    needs: "Needs",
    family: "Family support",
    invest: "Invest",
    wants: "Wants",
  };
  return (
    <div className="rounded-card space-y-4 border border-white/10 bg-forest-700 p-5 text-white">
      <div className="flex gap-2">
        {(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setSplit(PRESETS[key].split)}
            className="rounded-pill border border-white/30 px-3 py-1 text-sm"
          >
            {PRESETS[key].label}
          </button>
        ))}
      </div>
      {BUCKETS.map((id) => (
        <label key={id} className="block text-sm">
          <span className="flex justify-between">
            <span>{labels[id]}</span>
            <span className="tabular-nums">
              {split[id]}% · {formatINR(amounts[id])}
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={split[id]}
            onChange={(e) => setSplit(adjustSplit(split, id, Number(e.target.value)))}
            aria-label={labels[id]}
            className="mt-1 w-full accent-lime-500"
          />
        </label>
      ))}
      <Range
        label="Take-home pay"
        value={takeHome}
        min={15_000}
        max={200_000}
        step={1000}
        onChange={setTakeHome}
        format={formatINR}
      />
      <p className="text-xs text-white/70">{footnote}</p>
    </div>
  );
}
