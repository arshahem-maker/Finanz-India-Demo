"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import {
  CardGrid,
  ChoiceCard,
  Emoji,
  FzButton,
  FullScreenMoment,
  ProgressBar,
  BottomSheet,
  DisclosureLine,
} from "@/components/fz";
import {
  PATH_PREVIEW,
  pathFor,
  PATH_TITLES,
  type Goal,
  type Stage,
} from "@/content/personalization";
import { submitOnboarding } from "@/lib/store/sync";
import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";
import type { EmojiName } from "@/content/emoji-manifest";

// Seven questions and moments, then the plan (MASTER_PROMPT_V2 §9.2). Steps 1–7 show the progress bar.
const TOTAL_QUESTIONS = 7;

// Six goal cards (decision D3). Each maps to one of the existing goals, which drive the learning path.
const GOALS: { value: Goal; icon: EmojiName; label: string }[] = [
  { value: "first_sip", icon: "top-hat", label: "Investing (my first SIP)" },
  { value: "emergency_fund", icon: "evergreen-tree", label: "Saving" },
  { value: "payday_gap", icon: "money-bag", label: "Managing my first salary" },
  { value: "credit_score", icon: "credit-card", label: "Building my credit score" },
  { value: "first_sip", icon: "chart-increasing", label: "Understanding the share market" },
  { value: "first_sip", icon: "zany-face", label: "Just curious" },
];

const STAGES: { value: Stage; icon: EmojiName; label: string }[] = [
  { value: "student", icon: "graduation-cap", label: "Final-year student" },
  { value: "first_job", icon: "briefcase", label: "First job" },
  { value: "experienced", icon: "rocket", label: "Working 2+ years" },
  { value: "self_employed", icon: "mobile-phone", label: "Freelancer or self-employed" },
];

const KNOWLEDGE: { id: string; icon: EmojiName; label: string }[] = [
  { id: "zero", icon: "seedling", label: "I'm starting from zero" },
  { id: "basics", icon: "herb", label: "I know the basics" },
  { id: "invests", icon: "evergreen-tree", label: "I already invest a bit" },
];

const MINUTES: { id: string; label: string; note?: string }[] = [
  { id: "5", label: "5 minutes · Casual", note: "Most popular" },
  { id: "10", label: "10 minutes · Regular" },
  { id: "15", label: "15 minutes · Serious" },
];

export function OnboardingFlow() {
  const router = useRouter();
  const hydrated = useHydrated();
  const answers = useAppStore((s) => s.answers);
  const setAnswer = useAppStore((s) => s.setAnswer);
  const setPayday = useAppStore((s) => s.setPayday);
  const onboardedAt = useAppStore((s) => s.onboardedAt);
  const isAdult = useAppStore((s) => s.isAdult);
  const setAdult = useAppStore((s) => s.setAdult);
  const [step, setStep] = useState(1);
  // Steps 3 and 4 are shown but not saved yet: the store has no field for them (see the report and PROGRESS).
  const [knowledge, setKnowledge] = useState<string | null>(null);
  const [minutes, setMinutes] = useState("5");
  const [why, setWhy] = useState(false);
  // Several cards share a goal (first SIP), so the ring follows the card the person tapped.
  const [goalLabel, setGoalLabel] = useState<string | null>(null);

  // Returning visitors skip onboarding.
  useEffect(() => {
    if (hydrated && onboardedAt) router.replace("/home");
  }, [hydrated, onboardedAt, router]);

  useEffect(() => {
    if (!hydrated || onboardedAt || answers.acquisitionSource) return;
    const source = new URLSearchParams(window.location.search).get("source");
    if (source === "campus" || source === "community") setAnswer({ acquisitionSource: source });
  }, [hydrated, onboardedAt, answers.acquisitionSource, setAnswer]);

  if (!hydrated) return <div aria-hidden="true" className="bg-surface min-h-dvh" />;

  const back = () => (step === 1 ? router.push("/") : setStep(step - 1));
  const next = () => setStep(step + 1);
  const finish = () => {
    submitOnboarding(answers);
    router.push("/home");
  };

  if (step === 6) {
    return (
      <FullScreenMoment
        headline="From zero to your first investment"
        body={
          <div className="grid grid-cols-2 gap-3 text-left">
            {[
              {
                icon: "open-book" as const,
                title: "LESSONS",
                text: "Five minutes, one idea at a time",
              },
              { icon: "brain" as const, title: "QUIZ", text: "To lock in what you learn" },
              {
                icon: "wrapped-gift" as const,
                title: "REWARDS",
                text: "The kiwis you collect unlock perks",
              },
              {
                icon: "sparkles" as const,
                title: "FINANZ AI",
                text: "Ask about anything you didn't get",
              },
            ].map((tile) => (
              <div key={tile.title} className="rounded-card bg-surface text-ink p-4">
                <Emoji name={tile.icon} size={36} />
                <p className="mt-2 text-[15px] font-extrabold uppercase">{tile.title}</p>
                <p className="text-ink-2 mt-1 text-[14px] leading-5">{tile.text}</p>
              </div>
            ))}
          </div>
        }
        action={
          <FzButton className="w-full" onClick={next}>
            Continue
          </FzButton>
        }
      />
    );
  }

  if (step === 7) {
    return <HabitScreen payday={answers.payday} onPayday={setPayday} onContinue={next} />;
  }

  if (step === 8) {
    return <PlanScreen path={pathFor(answers)} onStart={finish} onLookAround={finish} />;
  }

  const canContinue =
    (step === 1 && goalLabel !== null) ||
    (step === 2 && Boolean(answers.stage)) ||
    (step === 3 && Boolean(knowledge)) ||
    (step === 4 && Boolean(minutes)) ||
    (step === 5 && isAdult);

  return (
    <main className="bg-surface text-ink flex min-h-dvh flex-col px-5 pt-4 pb-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Back"
          onClick={back}
          className="bg-chip grid size-9 place-items-center rounded-full"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <div className="flex-1">
          <ProgressBar value={(step - 1) / TOTAL_QUESTIONS} label="Onboarding progress" />
        </div>
      </div>

      <div className="mt-6 flex flex-1 flex-col gap-6">
        {step === 1 ? (
          <Question title="Let's get started!" sub="What's your financial goal?">
            <FzButton className="w-full" onClick={() => router.push("/lesson/welcome-to-finanz")}>
              Show me a sample lesson first
            </FzButton>
            <CardGrid label="Goal">
              {GOALS.map((g) => (
                <ChoiceCard
                  key={g.label}
                  icon={g.icon}
                  label={g.label}
                  selected={goalLabel === g.label}
                  onSelect={() => {
                    setGoalLabel(g.label);
                    setAnswer({ goal: g.value });
                  }}
                />
              ))}
            </CardGrid>
          </Question>
        ) : null}

        {step === 2 ? (
          <Question title="Where are you right now?" sub="This sets the examples you'll see.">
            <CardGrid label="Stage">
              {STAGES.map((s) => (
                <ChoiceCard
                  key={s.value}
                  icon={s.icon}
                  label={s.label}
                  selected={answers.stage === s.value}
                  onSelect={() => setAnswer({ stage: s.value })}
                />
              ))}
            </CardGrid>
          </Question>
        ) : null}

        {step === 3 ? (
          <Question title="How much do you know about money?" sub="Everyone starts with Lesson 1.">
            <div className="flex flex-col gap-3">
              {KNOWLEDGE.map((k) => (
                <ChoiceCard
                  key={k.id}
                  wide
                  icon={k.icon}
                  label={k.label}
                  selected={knowledge === k.id}
                  onSelect={() => setKnowledge(k.id)}
                />
              ))}
            </div>
          </Question>
        ) : null}

        {step === 4 ? (
          <Question title="How much time a day?" sub="You can change this later in Profile.">
            <div className="flex flex-col gap-3">
              {MINUTES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={minutes === m.id}
                  onClick={() => setMinutes(m.id)}
                  className={`text-ink flex items-center justify-between rounded-[16px] px-5 py-4 text-left text-[16px] font-semibold ${
                    minutes === m.id
                      ? "border-ink bg-selected border-2"
                      : "border-line bg-surface border-[1.5px]"
                  }`}
                >
                  <span>{m.label}</span>
                  {m.note ? <span className="text-grass text-[13px]">{m.note}</span> : null}
                </button>
              ))}
            </div>
          </Question>
        ) : null}

        {step === 5 ? (
          <Question title="One quick check" sub="Partners can only work with adults.">
            <ChoiceCard
              wide
              icon="ghost"
              label="I'm 18 or older"
              selected={isAdult}
              onSelect={() => setAdult(!isAdult)}
            />
            <p className="text-ink-2 text-[14px] leading-5">
              Your answers stay on this device until you choose to share.{" "}
              <button
                type="button"
                className="font-semibold underline"
                onClick={() => setWhy(true)}
              >
                Why?
              </button>
            </p>
            <BottomSheet open={why} onClose={() => setWhy(false)} title="Why 18 or older?">
              <p className="text-ink-2 mb-5 text-[16px] leading-6">
                Finanz India is for adults. It keeps you and your data safe under India&apos;s
                privacy law.
              </p>
              <FzButton className="w-full" onClick={() => setWhy(false)}>
                Got it
              </FzButton>
            </BottomSheet>
          </Question>
        ) : null}
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <FzButton className="w-full" disabled={!canContinue} onClick={next}>
          Continue
        </FzButton>
        <DisclosureLine />
      </div>
    </main>
  );
}

function Question({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-ink text-[28px] leading-[34px] font-bold tracking-[-0.01em]">{title}</h1>
      <p className="text-ink-2 -mt-2 text-[16px]">{sub}</p>
      {children}
    </section>
  );
}

function HabitScreen({
  payday,
  onPayday,
  onContinue,
}: {
  payday?: number;
  onPayday: (n: number) => void;
  onContinue: () => void;
}) {
  const [draft, setDraft] = useState(payday ? String(payday) : "");
  return (
    <FullScreenMoment
      variant="light"
      headline="Build a habit!"
      body={
        <div className="flex flex-col items-center gap-5">
          <div
            className="rounded-card bg-surface shadow-soft grid grid-cols-7 gap-2 p-4"
            aria-hidden
          >
            {Array.from({ length: 28 }, (_, i) => (
              <span
                key={i}
                className={`text-surface grid size-7 place-items-center rounded-full text-[12px] font-bold ${i < 13 ? "bg-check" : "bg-dot-empty"}`}
              >
                {i < 13 ? "✓" : ""}
              </span>
            ))}
          </div>
          <Emoji name="trophy" size={56} />
          <p>In 14 days, a simple gesture can become a pleasant routine that improves your life.</p>
          <label className="text-ink flex w-full max-w-xs flex-col gap-2 text-left text-[15px] font-semibold">
            Remind me on payday (day of the month, optional)
            <input
              inputMode="numeric"
              value={draft}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
                setDraft(digits);
                const n = Number(digits);
                if (Number.isInteger(n) && n >= 1 && n <= 31) onPayday(n);
              }}
              placeholder="Day 1–31"
              className="rounded-pill border-line h-12 border px-4 font-normal"
            />
          </label>
        </div>
      }
      action={
        <FzButton className="w-full" onClick={onContinue}>
          Continue
        </FzButton>
      }
    />
  );
}

function PlanScreen({
  path,
  onStart,
  onLookAround,
}: {
  path: ReturnType<typeof pathFor>;
  onStart: () => void;
  onLookAround: () => void;
}) {
  const steps = PATH_PREVIEW[path];
  return (
    <FullScreenMoment
      headline="A path made for you"
      illustration={<Emoji name="direct-hit" size={96} />}
      body={
        <div className="flex flex-col gap-4">
          <div className="rounded-card bg-surface/10 p-4 text-left">
            <p className="text-lime text-[13px] font-bold tracking-wide uppercase">
              {PATH_TITLES[path]}
            </p>
            <ol className="mt-3 space-y-2">
              {steps.map((s, i) => (
                <li key={s} className="text-surface flex items-center gap-3 text-[15px]">
                  <span className="bg-lime text-forest grid size-6 place-items-center rounded-full font-bold">
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
          <p className="text-lime text-[15px] font-semibold">+20 kiwis to start</p>
        </div>
      }
      action={
        <div className="flex flex-col gap-3">
          <FzButton className="w-full" onClick={onStart}>
            Go to my learning home
          </FzButton>
          <FzButton variant="ghost-on-dark" onClick={onLookAround}>
            Look around first
          </FzButton>
        </div>
      }
    />
  );
}
