"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { LimeButton } from "@/components/brand/lime-button";
import { SectionTag } from "@/components/brand/section-tag";
import { Wordmark } from "@/components/brand/wordmark";
import { Rocket } from "@/components/illustrations";
import { haptic } from "@/lib/haptics";
import { PATH_PREVIEW, pathFor, PATH_TITLES } from "@/content/personalization";
import type { Goal, IncomeBand, Stage } from "@/content/personalization";
import { submitOnboarding } from "@/lib/store/sync";
import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";
import { cn } from "@/lib/utils";

type Screen = "welcome" | "q1" | "q2" | "q3" | "plan";

const Q1: { value: Stage; emoji: string; title: string; sub: string }[] = [
  {
    value: "student",
    emoji: "🎓",
    title: "Final-year student",
    sub: "Placement season, first offer",
  },
  { value: "first_job", emoji: "💼", title: "First job", sub: "Under 2 years of salary" },
  {
    value: "experienced",
    emoji: "🚀",
    title: "Working 2+ years",
    sub: "Salary's in, savings aren't",
  },
  {
    value: "self_employed",
    emoji: "🧑‍💻",
    title: "Freelancer or self-employed",
    sub: "Income comes in waves",
  },
];

const Q2: { value: Goal; emoji: string; title: string; sub: string }[] = [
  { value: "first_sip", emoji: "🌱", title: "Start my first SIP", sub: "Turn salary into a habit" },
  {
    value: "emergency_fund",
    emoji: "🛟",
    title: "Build an emergency fund",
    sub: "Sleep better at month-end",
  },
  {
    value: "credit_score",
    emoji: "💳",
    title: "Build my credit score",
    sub: "For loans that come later",
  },
  {
    value: "payday_gap",
    emoji: "📅",
    title: "Stop running out before payday",
    sub: "Where does it all go?",
  },
  {
    value: "salary_slip",
    emoji: "🧾",
    title: "Understand my salary slip",
    sub: "CTC vs in-hand, finally",
  },
];

const Q3: { value: IncomeBand; title: string }[] = [
  { value: "lt_25k", title: "Under ₹25k" },
  { value: "25k_50k", title: "₹25k–50k" },
  { value: "50k_1l", title: "₹50k–1 lakh" },
  { value: "gt_1l", title: "₹1 lakh+" },
  { value: "undisclosed", title: "Prefer not to say" },
];

const STEP_OF: Partial<Record<Screen, number>> = { q1: 1, q2: 2, q3: 3 };

export function OnboardingFlow() {
  const router = useRouter();
  const hydrated = useHydrated();
  const answers = useAppStore((s) => s.answers);
  const setAnswer = useAppStore((s) => s.setAnswer);
  const onboardedAt = useAppStore((s) => s.onboardedAt);
  const isAdult = useAppStore((s) => s.isAdult);
  const [screen, setScreen] = useState<Screen>("welcome");

  // Returning visitors skip onboarding. Mid-onboarding visitors resume at the plan reveal.
  useEffect(() => {
    if (hydrated && onboardedAt) router.replace("/home");
  }, [hydrated, onboardedAt, router]);

  if (!hydrated) return <FullscreenSkeleton />;

  function pick<T>(key: "stage" | "goal" | "incomeBand", value: T, next: Screen) {
    haptic();
    setAnswer({ [key]: value });
    window.setTimeout(() => setScreen(next), 250); // auto-advance after 250 ms (§8.1)
  }

  if (screen === "welcome") {
    return <Welcome isAdult={isAdult} onStart={() => setScreen("q1")} />;
  }

  if (screen === "plan") {
    return (
      <PlanReveal
        answers={answers}
        onName={(name) => setAnswer({ name })}
        onContinue={() => {
          submitOnboarding(answers);
          router.push("/lesson/sip-habit-not-hype");
        }}
        onLookAround={() => {
          submitOnboarding(answers);
          router.push("/home");
        }}
      />
    );
  }

  const step = STEP_OF[screen] ?? 1;
  const back =
    screen === "q1" ? () => setScreen("welcome") : () => setScreen(screen === "q2" ? "q1" : "q2");

  return (
    <div className="text-forest-700 flex min-h-dvh flex-col bg-white px-6 pt-6 pb-8">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={back}
          aria-label="Back"
          className="rounded-pill flex size-11 items-center justify-center"
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
        </button>
        <div
          className="flex flex-1 gap-1.5"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={step}
        >
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={cn("rounded-pill h-1.5 flex-1", n <= step ? "bg-lime-500" : "bg-lime-100")}
            />
          ))}
        </div>
        <span className="text-xs font-semibold tabular-nums">{step} of 3</span>
      </header>

      {screen === "q1" ? (
        <QuestionCards
          title="WHICH ONE IS YOU?"
          options={Q1}
          selected={answers.stage}
          onPick={(v) => pick("stage", v, "q2")}
        />
      ) : null}
      {screen === "q2" ? (
        <QuestionCards
          title="WHAT'S YOUR FIRST MONEY GOAL?"
          options={Q2}
          selected={answers.goal}
          onPick={(v) => pick("goal", v, "q3")}
        />
      ) : null}
      {screen === "q3" ? (
        <IncomeQuestion
          selected={answers.incomeBand}
          onPick={(v) => pick("incomeBand", v, "plan")}
        />
      ) : null}
    </div>
  );
}

function FullscreenSkeleton() {
  return <div aria-hidden="true" className="bg-forest-700 min-h-dvh animate-pulse" />;
}

function Welcome({ isAdult, onStart }: { isAdult: boolean; onStart: () => void }) {
  const setAdult = useAppStore((s) => s.setAdult);
  const [why, setWhy] = useState(false);
  return (
    <main className="bg-forest-700 relative flex min-h-dvh flex-col justify-between overflow-hidden px-6 pt-8 pb-8 text-white">
      <div className="space-y-6">
        <Wordmark />
        <h1 className="font-display text-5xl leading-[0.95] uppercase">
          Know your money, choose your life
        </h1>
        <p className="text-lg text-white/85">
          5-minute lessons for your first salary. Made for India.
        </p>
        <p className="text-sm text-lime-300">Finanz says it has trained 500,000+ new investors (its own figure, not verified here)</p>

        <label className="rounded-card flex items-start gap-3 bg-white/10 p-4">
          <input
            type="checkbox"
            checked={isAdult}
            onChange={(e) => setAdult(e.target.checked)}
            className="mt-1 size-5 accent-lime-500"
          />
          <span className="text-sm">
            I&apos;m 18 or older.{" "}
            <button
              type="button"
              onClick={() => setWhy((v) => !v)}
              className="underline underline-offset-4"
            >
              Why?
            </button>
            {why ? (
              <span className="mt-2 block text-white/75">
                Finanz India is for adults. It keeps you and your data safe under India&apos;s
                privacy law.
              </span>
            ) : null}
          </span>
        </label>
      </div>

      <div className="space-y-4">
        <LimeButton full disabled={!isAdult} onClick={onStart}>
          Let&apos;s go
        </LimeButton>
        <p className="text-center text-xs text-white/60">
          Education only · No investment advice · Free forever
        </p>
      </div>
    </main>
  );
}

function QuestionCards<T extends string>({
  title,
  options,
  selected,
  onPick,
}: {
  title: string;
  options: { value: T; emoji: string; title: string; sub: string }[];
  selected?: T;
  onPick: (value: T) => void;
}) {
  return (
    <section className="mt-8 flex flex-1 flex-col gap-4">
      <h1 className="font-display text-4xl leading-[0.95] uppercase">{title}</h1>
      <ul className="space-y-3">
        {options.map((o) => (
          <li key={o.value}>
            <button
              type="button"
              aria-pressed={selected === o.value}
              onClick={() => onPick(o.value)}
              className={cn(
                "rounded-card flex min-h-16 w-full items-center gap-4 border-2 p-4 text-left transition-colors",
                selected === o.value
                  ? "border-forest-700 bg-lime-100"
                  : "border-forest-700/15 bg-white hover:bg-lime-50",
              )}
            >
              <span aria-hidden="true" className="text-2xl">
                {o.emoji}
              </span>
              <span>
                <span className="block font-semibold">{o.title}</span>
                <span className="text-ink-500 block text-sm">{o.sub}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function IncomeQuestion({
  selected,
  onPick,
}: {
  selected?: IncomeBand;
  onPick: (value: IncomeBand) => void;
}) {
  return (
    <section className="mt-8 flex flex-1 flex-col gap-4">
      <h1 className="font-display text-4xl leading-[0.95] uppercase">Monthly take-home?</h1>
      <p className="text-ink-500 text-sm">
        Only used to personalise your lessons. Partners never see your answer.
      </p>
      <ul className="space-y-3">
        {Q3.map((o) => (
          <li key={o.value}>
            <button
              type="button"
              aria-pressed={selected === o.value}
              onClick={() => onPick(o.value)}
              className={cn(
                "rounded-card flex min-h-14 w-full items-center border-2 px-4 text-left font-semibold transition-colors",
                selected === o.value
                  ? "border-forest-700 bg-lime-100"
                  : "border-forest-700/15 bg-white hover:bg-lime-50",
              )}
            >
              {o.title}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PlanReveal({
  answers,
  onName,
  onContinue,
  onLookAround,
}: {
  answers: { goal?: Goal; name?: string };
  onName: (name: string) => void;
  onContinue: () => void;
  onLookAround: () => void;
}) {
  const path = pathFor(answers);
  const steps = PATH_PREVIEW[path];
  return (
    <main className="bg-forest-700 flex min-h-dvh flex-col px-6 pt-8 pb-8 text-white">
      <div className="flex flex-1 flex-col items-center gap-5 text-center">
        <Rocket size={120} className="mt-4 animate-none" />
        <SectionTag>Your plan</SectionTag>
        <h1 className="font-display text-4xl leading-[0.95] uppercase">
          Your plan is ready{answers.name ? `, ${answers.name}` : ""}!
        </h1>
        <label className="w-full max-w-xs text-left text-sm">
          <span className="mb-1 block text-white/75">What should we call you?</span>
          <input
            type="text"
            maxLength={40}
            defaultValue={answers.name ?? ""}
            onChange={(e) => onName(e.target.value)}
            placeholder="Optional"
            className="rounded-pill h-12 w-full border border-white/30 bg-white/10 px-4 text-white placeholder:text-white/50"
          />
        </label>

        <div className="rounded-card w-full max-w-xs bg-white/10 p-4 text-left">
          <p className="text-xs font-semibold tracking-wider text-lime-300 uppercase">
            {PATH_TITLES[path]}
          </p>
          <ol className="mt-3 space-y-2">
            {steps.map((s, i) => (
              <li key={s} className="flex items-center gap-3 text-sm">
                <span className="text-forest-700 flex size-6 items-center justify-center rounded-full bg-lime-500 font-semibold">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </div>
        <p className="text-sm text-lime-300">+20 🥝 welcome kiwis</p>
      </div>

      <div className="mt-6 space-y-3">
        <LimeButton full onClick={onContinue}>
          Start lesson 1 · 4 min
        </LimeButton>
        <button
          type="button"
          onClick={onLookAround}
          className="h-11 w-full text-sm text-white/80 underline underline-offset-4"
        >
          Look around first
        </button>
      </div>
    </main>
  );
}
