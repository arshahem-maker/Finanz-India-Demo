"use client";

import { Emoji } from "@/components/fz";
import type { EmojiName } from "@/content/emoji-manifest";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SIP_RATE_CHIPS, sipFutureValue } from "@/lib/sip";
import { buildMonthlyIcs } from "@/lib/ics";
import { formatINR, inrWords } from "@/lib/money";
import { useAppStore } from "@/lib/store/app-store";
import { isLocalMode } from "@/lib/lead-client";
import { currentLessonOwner } from "@/lib/store/lesson-sync";
import { ensureAnonymousSession } from "@/lib/supabase/anonymous";
import {
  adjustSplit,
  amountsFor,
  BUCKETS,
  type BucketId,
  CREDIT_QUESTIONS,
  creditReadiness,
  emergencyTarget,
  blankChallengeUrl,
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

// Practice tiles (MASTER_PROMPT_V2 §9.5): full width, 96 px, emoji on the left. The Academy page carries the title.
const TOOL_ICON: Record<string, EmojiName> = {
  sip: "chart-increasing",
  splitter: "money-bag",
  emergency: "bank",
  credit: "check-mark-button",
};

export function ToolsIndex() {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[14px] text-ink-3">Small calculators to plan your money. Illustrative only.</p>
      {TOOL_LIST.map((tool) => (
        <Link
          key={tool.slug}
          href={`/academy/practice/${tool.slug}`}
          className="flex h-24 items-center gap-4 rounded-card border-[1.5px] border-line bg-surface px-4 transition-transform active:scale-[0.98]"
        >
          <Emoji name={TOOL_ICON[tool.slug]} size={40} />
          <span className="min-w-0 flex-1">
            <span className="block text-[17px] font-bold text-ink">{tool.title}</span>
            <span className="mt-0.5 block text-[14px] leading-5 text-ink-3">{tool.blurb}</span>
          </span>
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
      <PaydayRehearsal track />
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

/** A private example. Inputs are held only in this component and never placed in a URL. */
export function PaydayRehearsal({ track = false }: { track?: boolean }) {
  const [values, setValues] = useState({ income: 35000, essentials: 22000, family: 5000, buffer: 3000, sip: 2000, surprise: 0 });
  const [paused, setPaused] = useState(false);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [owner, setOwner] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const review = useSyncExternalStore(
    () => () => undefined,
    () => track && new URLSearchParams(window.location.search).get("review") === "1",
    () => false,
  );
  const [reviewAnswer, setReviewAnswer] = useState<string | null>(null);
  const operationId = useRef<string | null>(null);
  const [copied, setCopied] = useState(false);
  const challengeLink = useSyncExternalStore(
    () => () => undefined,
    () => blankChallengeUrl(window.location.origin),
    () => "",
  );
  async function copyChallenge() {
    try {
      await navigator.clipboard.writeText(challengeLink);
      setCopied(true);
    } catch {
      // The read-only field below stays selectable for copying by hand.
    }
  }
  const recordExercise = useAppStore((state) => state.recordExercise);
  useEffect(() => {
    let active = true;
    if (track && !isLocalMode()) void currentLessonOwner().then(async (id) => id ?? (await ensureAnonymousSession())?.id ?? null).then((id) => { if (active) setOwner(id); }).catch(() => undefined);
    return () => { active = false; };
  }, [track]);
  async function saveExercise() {
    setSaving(true); setSaveError("");
    try {
      const id = operationId.current ??= crypto.randomUUID();
      if (!isLocalMode()) {
        if (!owner || (await currentLessonOwner()) !== owner) throw new Error("Your session changed. The exercise can still be explored on this device.");
        const response = await fetch("/api/activity", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ operationId: id, expectedUserId: owner, exerciseId: "payday-rehearsal-v1" }) });
        if (!response.ok) throw new Error("Could not save your activity. Try again.");
        if ((await currentLessonOwner()) !== owner) throw new Error("Your session changed. The exercise was recorded in the earlier session.");
      }
      recordExercise(id); setSaved(true);
    } catch (error) { setSaveError(error instanceof Error ? error.message : "Could not save your activity."); }
    finally { setSaving(false); }
  }
  const fields = [
    ["income", "Take-home pay"], ["essentials", "Essentials"], ["family", "Family commitments"],
    ["buffer", "Protected set-aside"], ["sip", "Planned contribution"], ["surprise", "Unexpected cost"],
  ] as const;
  const remaining = values.income - values.essentials - values.family - values.buffer - (paused ? 0 : values.sip) - values.surprise;
  return (
    <Card className="space-y-4 bg-white p-5">
      <h2 className="text-forest-900 text-lg font-semibold">Try a payday example</h2>
      {review && <div className="space-y-2 rounded-lg bg-lime-50 p-3">
        <p className="text-forest-900 font-semibold">Your salary arrives late. What could you review first?</p>
        <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" onClick={() => setReviewAnswer("buffer")}>Essential costs and buffer</Button><Button type="button" variant="outline" onClick={() => setReviewAnswer("increase")}>Increase every payment</Button></div>
        {reviewAnswer && <p role="status" className="text-sm">{reviewAnswer === "buffer" ? "Reviewing essentials and your buffer can help you understand your options." : "Increasing payments can make a shortfall worse. Review essentials and your buffer first."}</p>}
      </div>}
      <p className="text-forest-600 text-sm">Change these fictional amounts to explore a plan. The protected set-aside stays untouched in this example. Your inputs stay on this screen.</p>
      {fields.map(([id, label]) => (
        <NumberField key={id} id={`rehearsal-${id}`} label={`${label} (₹)`} value={values[id]}
          onChange={(value) => setValues((current) => ({ ...current, [id]: Math.min(value, 100000000) }))} />
      ))}
      <Button type="button" variant="outline" onClick={() => setValues((v) => ({ ...v, surprise: 5000 }))}>
        Try a ₹5,000 repair
      </Button>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={paused} onChange={(event) => setPaused(event.target.checked)} />
        Pause the example contribution
      </label>
      <p className="text-forest-900 font-semibold" aria-live="polite">{remaining < 0 ? `Short by ${formatINR(-remaining)}` : `${formatINR(remaining)} left`}</p>
      <p className="text-forest-600 text-sm">This is an illustration. The switch does not change a real payment mandate.</p>
      {paused && <div className="space-y-2">
        <p className="text-forest-900 font-semibold">Did pausing this instalment sell the units already held?</p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => setAnswer(true)}>Yes</Button>
          <Button type="button" variant="outline" onClick={() => setAnswer(false)}>No</Button>
        </div>
        {answer !== null && <p role="status" className="text-forest-700 text-sm">{answer ? "Try again. " : "Correct. "}Pausing stops future instalments. Existing units remain invested unless you redeem them. Check your provider’s timing and rules.</p>}
      </div>}
      {track && answer === false && values.surprise > 0 && <div className="space-y-2">
        <Button type="button" onClick={() => void saveExercise()} disabled={saving || saved}>{saved ? "Exercise saved" : saving ? "Saving…" : "Save exercise as complete"}</Button>
        <p className="text-forest-600 text-xs">Only a completion marker is saved. Your amounts are not sent.</p>
        {saveError && <p role="alert" className="text-danger text-sm">{saveError}</p>}
      </div>}
      <div className="border-forest-100 space-y-2 border-t pt-3">
        <p className="text-forest-900 text-sm font-semibold">Share a blank challenge</p>
        <p className="text-forest-600 text-xs">The link has no amounts, names or scores. It opens the same fictional example.</p>
        <Button type="button" variant="outline" onClick={() => void copyChallenge()}>
          {copied ? "Link copied" : "Copy challenge link"}
        </Button>
        <input
          readOnly
          aria-label="Challenge link"
          value={challengeLink}
          onFocus={(e) => e.currentTarget.select()}
          className="border-forest-200 w-full rounded-lg border px-3 py-2 text-xs"
        />
      </div>
    </Card>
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
      <Link href="/academy?tab=practice" className="text-forest-600 text-sm underline">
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
