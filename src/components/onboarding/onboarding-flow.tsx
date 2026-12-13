"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { LimeButton } from "@/components/brand/lime-button";
import { SectionTag } from "@/components/brand/section-tag";
import { Wordmark } from "@/components/brand/wordmark";
import { Rocket } from "@/components/illustrations";
import { PATH_PREVIEW, pathFor, PATH_TITLES } from "@/content/personalization";
import type { Goal, Stage } from "@/content/personalization";
import { submitOnboarding } from "@/lib/store/sync";
import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";

type Screen = "welcome" | "questions" | "plan";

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

  useEffect(() => {
    if (!hydrated || onboardedAt || answers.acquisitionSource) return;
    const source = new URLSearchParams(window.location.search).get("source");
    if (source === "campus" || source === "community") setAnswer({ acquisitionSource: source });
  }, [hydrated, onboardedAt, answers.acquisitionSource, setAnswer]);

  if (!hydrated) return <FullscreenSkeleton />;

  if (screen === "welcome") {
    return <Welcome isAdult={isAdult} onStart={() => setScreen("questions")} />;
  }

  if (screen === "plan") {
    return (
      <PlanReveal
        answers={answers}
        onContinue={() => {
          submitOnboarding(answers);
          router.push("/home");
        }}
        onLookAround={() => {
          submitOnboarding(answers);
          router.push("/home");
        }}
      />
    );
  }

  return (
    <main className="text-forest-700 min-h-dvh bg-white px-6 py-8">
      <button type="button" className="underline" onClick={() => setScreen("welcome")}>Back</button>
      <h1 className="font-display mt-6 text-4xl uppercase">Make your plan</h1>
      <p className="mt-2 text-sm">Choose a goal and tell us where you are in your journey.</p>
      <label className="mt-6 block font-semibold">What would you like help with?
        <select value={answers.goal ?? ""} onChange={(e) => setAnswer({ goal: e.target.value as Goal })} className="mt-2 block w-full rounded-lg border p-3">
          <option value="" disabled>Choose your goal</option>
          {Q2.map((option) => <option key={option.value} value={option.value}>{option.title}</option>)}
        </select>
      </label>
      <label className="mt-6 block font-semibold">Where are you in your journey?
        <select value={answers.stage ?? ""} onChange={(e) => setAnswer({ stage: e.target.value as Stage })} className="mt-2 block w-full rounded-lg border p-3">
          <option value="" disabled>Choose your stage</option>
          {Q1.map((option) => <option key={option.value} value={option.value}>{option.title}</option>)}
        </select>
      </label>
      <LimeButton full className="mt-8" disabled={!answers.goal || !answers.stage} onClick={() => setScreen("plan")}>See my plan</LimeButton>
    </main>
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
              className="inline-flex min-h-11 items-center underline underline-offset-4"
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
        <Link href="/preview" className="flex min-h-11 items-center justify-center text-sm font-semibold text-lime-300 underline underline-offset-4">Try the two-minute demo</Link>
        <p className="text-center text-xs text-white/60">
          Education only · No investment advice · No fees for learners
        </p>
      </div>
    </main>
  );
}

function PlanReveal({
  answers,
  onContinue,
  onLookAround,
}: {
  answers: { goal?: Goal; name?: string };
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
          Go to my learning home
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
