"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SIP_RATE_CHIPS, sipFutureValue } from "@/lib/sip";
import { buildMonthlyIcs } from "@/lib/ics";
import { formatINR, inrWords } from "@/lib/money";
import { useAppStore } from "@/lib/store/app-store";
import {
  adjustSplit,
  amountsFor,
  BUCKETS,
  type BucketId,
  CREDIT_QUESTIONS,
  creditReadiness,
  emergencyTarget,
  monthsCovered,
  PRESETS,
  type Split,
  ringFill,
} from "@/lib/tools";

import { TOOL_LIST, type ToolSlug } from "@/lib/tools-catalog";

export { TOOL_LIST };

const DISCLAIMER = "Illustration only, not a prediction. Education only, not investment advice.";

function NumberField({
  id,
  label,
  value,
  onChange,
  min = 0,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-forest-800 block text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        value={value}
        onChange={(e) => onChange(Math.max(min, Math.floor(Number(e.target.value) || 0)))}
        className="border-forest-200 mt-1 w-full rounded-lg border bg-white px-3 py-2 text-base"
      />
    </div>
  );
}

export function ToolsIndex() {
  return (
    <div className="space-y-4 px-4 pb-8 pt-4">
      <header>
        <h1 className="text-forest-900 font-display text-3xl uppercase">Tools</h1>
        <p className="text-forest-600 mt-1 text-sm">Small calculators to plan your money. Illustrative only.</p>
      </header>
      {TOOL_LIST.map((tool) => (
        <Link key={tool.slug} href={`/tools/${tool.slug}`} className="block">
          <Card className="bg-white p-5">
            <div className="text-forest-900 font-semibold">{tool.title}</div>
            <div className="text-forest-600 mt-1 text-sm">{tool.blurb}</div>
          </Card>
        </Link>
      ))}
    </div>
  );
}

export function SipTool() {
  const [monthly, setMonthly] = useState(2000);
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState<number>(0.08);
  const [day, setDay] = useState(7);
  const result = sipFutureValue({ monthly, years, annualRate: rate });
  const maxBar = Math.max(result.value, result.invested, 1);

  const addToCalendar = () => {
    const ics = buildMonthlyIcs({
      title: "Finanz: monthly SIP day",
      dayOfMonth: day,
      description: "A reminder for your monthly SIP. Illustration only.",
      uid: "finanz-sip-day",
      dtstamp: new Date(),
    });
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "finanz-sip-day.ics";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 px-4 pb-8 pt-4">
      <ToolHeader title="SIP calculator" />
      <Card className="space-y-4 bg-white p-5">
        <div>
          <label htmlFor="sip-monthly" className="text-forest-800 block text-sm font-semibold">
            Monthly amount: {formatINR(monthly)}
          </label>
          <input id="sip-monthly" type="range" min={250} max={20000} step={250} value={monthly} onChange={(e) => setMonthly(Number(e.target.value))} className="w-full accent-lime-600" />
        </div>
        <div>
          <label htmlFor="sip-years" className="text-forest-800 block text-sm font-semibold">
            Years: {years}
          </label>
          <input id="sip-years" type="range" min={1} max={20} value={years} onChange={(e) => setYears(Number(e.target.value))} className="w-full accent-lime-600" />
        </div>
        <fieldset>
          <legend className="text-forest-800 text-sm font-semibold">Assumed growth per year</legend>
          <div className="mt-2 flex gap-2">
            {SIP_RATE_CHIPS.map((r) => (
              <button key={r} type="button" aria-pressed={rate === r} onClick={() => setRate(r)} className={`rounded-full px-3 py-1 text-sm font-semibold ${rate === r ? "bg-lime-500 text-forest-900" : "bg-forest-50 text-forest-700"}`}>
                {Math.round(r * 100)}%
              </button>
            ))}
          </div>
        </fieldset>
      </Card>

      <Card className="space-y-3 bg-white p-5" aria-live="polite">
        <Bar label="You put in" amount={result.invested} width={result.invested / maxBar} tone="bg-forest-300" />
        <Bar label="Illustrative value" amount={result.value} width={result.value / maxBar} tone="bg-lime-500" />
        <p className="text-forest-800 text-sm">
          Illustrative value {formatINR(result.value)} ({inrWords(result.value)}).
        </p>
        <p className="text-forest-600 text-xs">{DISCLAIMER} Real returns vary and can be negative.</p>
      </Card>

      <Card className="space-y-3 bg-white p-5">
        <label htmlFor="sip-day" className="text-forest-800 block text-sm font-semibold">
          SIP day of the month
        </label>
        <input id="sip-day" type="number" min={1} max={28} value={day} onChange={(e) => setDay(Math.min(28, Math.max(1, Math.floor(Number(e.target.value) || 1))))} className="border-forest-200 w-full rounded-lg border bg-white px-3 py-2" />
        <Button onClick={addToCalendar} variant="outline" className="w-full border-forest-300" size="lg">
          Add SIP day to calendar
        </Button>
      </Card>
    </div>
  );
}

function Bar({ label, amount, width, tone }: { label: string; amount: number; width: number; tone: string }) {
  return (
    <div>
      <div className="text-forest-800 flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-semibold">{formatINR(amount)}</span>
      </div>
      <div className="bg-forest-50 mt-1 h-3 w-full rounded-full">
        <div className={`${tone} h-3 rounded-full transition-[width] duration-300`} style={{ width: `${Math.round(width * 100)}%` }} />
      </div>
    </div>
  );
}

export function SplitterTool() {
  const savedSplit = useAppStore((s) => s.savedSplit);
  const saveSplit = useAppStore((s) => s.saveSplit);
  const [takeHome, setTakeHome] = useState(50_000);
  const [split, setSplit] = useState<Split>(PRESETS["india-starter"].split);
  const amounts = amountsFor(takeHome, split);
  const labels: Record<BucketId, string> = { needs: "Needs", family: "Family support", invest: "Invest", wants: "Wants" };

  return (
    <div className="space-y-5 px-4 pb-8 pt-4">
      <ToolHeader title="Salary-day splitter" />
      <Card className="space-y-4 bg-white p-5">
        <NumberField id="takehome" label="Take-home pay per month (₹)" value={takeHome} onChange={setTakeHome} />
        <div className="flex flex-wrap gap-2">
          {(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((key) => (
            <button key={key} type="button" onClick={() => setSplit(PRESETS[key].split)} className="bg-forest-50 text-forest-800 rounded-full px-3 py-1 text-sm font-semibold">
              {PRESETS[key].label}
            </button>
          ))}
        </div>
        {BUCKETS.map((id) => (
          <div key={id}>
            <label htmlFor={`split-${id}`} className="text-forest-800 flex justify-between text-sm font-semibold">
              <span>{labels[id]}</span>
              <span>
                {split[id]}% · {formatINR(amounts[id])}
              </span>
            </label>
            <input id={`split-${id}`} type="range" min={0} max={100} value={split[id]} onChange={(e) => setSplit(adjustSplit(split, id, Number(e.target.value)))} className="w-full accent-lime-600" />
          </div>
        ))}
        <p className="text-forest-600 text-xs">The four buckets always add up to 100%.</p>
        <Button onClick={() => saveSplit(split)} className="w-full bg-lime-500 text-forest-900 hover:bg-lime-400" size="lg">
          Save as my plan
        </Button>
        {savedSplit && <p className="text-forest-700 text-sm">Saved on this device.</p>}
      </Card>
    </div>
  );
}

export function EmergencyTool() {
  const [expenses, setExpenses] = useState(30_000);
  const [savings, setSavings] = useState(0);
  const target = emergencyTarget(expenses);
  const months = monthsCovered(savings, expenses);
  const fill = ringFill(savings, expenses);
  const circumference = 2 * Math.PI * 44;

  return (
    <div className="space-y-5 px-4 pb-8 pt-4">
      <ToolHeader title="Emergency fund target" />
      <Card className="space-y-4 bg-white p-5">
        <NumberField id="expenses" label="Essential expenses per month (₹)" value={expenses} onChange={setExpenses} />
        <NumberField id="savings" label="Savings you have set aside (₹)" value={savings} onChange={setSavings} />
      </Card>
      <Card className="space-y-3 bg-white p-5" aria-live="polite">
        <p className="text-forest-800 text-sm">
          Target: {formatINR(target.min)} to {formatINR(target.max)} (3 to 6 months of essentials).
        </p>
        <div className="flex items-center gap-4">
          <svg viewBox="0 0 100 100" className="size-24 -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="44" className="fill-none stroke-forest-100" strokeWidth="10" />
            <circle cx="50" cy="50" r="44" className="fill-none stroke-lime-500" strokeWidth="10" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - fill)} />
          </svg>
          <div>
            <div className="text-forest-900 font-display text-2xl">{months} months</div>
            <div className="text-forest-600 text-xs">covered by your savings</div>
          </div>
        </div>
        <p className="text-forest-600 text-xs">{DISCLAIMER}</p>
      </Card>
    </div>
  );
}

export function CreditTool() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showResult, setShowResult] = useState(false);
  const answered = CREDIT_QUESTIONS.every((q) => answers[q.id] !== undefined);
  const result = creditReadiness(answers);
  const levelText = { "getting-started": "Getting started", building: "Building good habits", ready: "Habits in good shape" } as const;

  return (
    <div className="space-y-5 px-4 pb-8 pt-4">
      <ToolHeader title="Credit readiness check" />
      {!showResult ? (
        <>
          {CREDIT_QUESTIONS.map((q) => (
            <Card key={q.id} className="bg-white p-5">
              <fieldset>
                <legend className="text-forest-900 text-sm font-semibold">{q.question}</legend>
                <div className="mt-2 space-y-2">
                  {q.options.map((o, i) => (
                    <label key={o.label} className="text-forest-800 flex cursor-pointer items-center gap-2 text-sm">
                      <input type="radio" name={q.id} checked={answers[q.id] === i} onChange={() => setAnswers({ ...answers, [q.id]: i })} className="accent-lime-600" />
                      {o.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            </Card>
          ))}
          <Button onClick={() => setShowResult(true)} disabled={!answered} className="w-full bg-lime-500 text-forest-900 hover:bg-lime-400" size="lg">
            See my result
          </Button>
        </>
      ) : (
        <Card className="space-y-3 bg-white p-5" aria-live="polite">
          <div className="text-forest-900 font-display text-2xl">{levelText[result.level]}</div>
          <p className="text-forest-700 text-sm">
            {result.points} of {result.max} points. This checks habits, not your credit score.
          </p>
          {result.tips.map((tip) => (
            <p key={tip} className="text-forest-800 text-sm">• {tip}</p>
          ))}
          <p className="text-forest-600 text-xs">Education only. Check your own credit report with a credit bureau.</p>
          <Button onClick={() => setShowResult(false)} variant="outline" className="w-full border-forest-300" size="lg">
            Change answers
          </Button>
        </Card>
      )}
    </div>
  );
}

function ToolHeader({ title }: { title: string }) {
  return (
    <header>
      <Link href="/tools" className="text-forest-600 text-sm underline">
        All tools
      </Link>
      <h1 className="text-forest-900 font-display mt-1 text-3xl uppercase">{title}</h1>
    </header>
  );
}

/** Picks the tool for a slug. The slug is checked by the server page first. */
export function ToolRouter({ slug }: { slug: ToolSlug }) {
  switch (slug) {
    case "sip":
      return <SipTool />;
    case "splitter":
      return <SplitterTool />;
    case "emergency":
      return <EmergencyTool />;
    case "credit":
      return <CreditTool />;
  }
}
