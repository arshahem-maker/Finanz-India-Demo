"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getStory } from "@/content/stories";

import { LimeButton } from "@/components/brand/lime-button";
import { SectionTag } from "@/components/brand/section-tag";
import { Glass } from "@/components/brand/glass";
import { Spotlight } from "@/components/illustrations";
import { LESSONS, PATH_LESSONS } from "@/content/lessons";
import { PATH_TITLES, pathFor } from "@/content/personalization";
import { daysUntilPayday, greetingForIst } from "@/lib/ist";
import { readinessScore } from "@/lib/readiness";
import { MAX_SIP_LESSONS as SIP_TOTAL } from "@/content/lessons";
import { flushSync } from "@/lib/store/sync";
import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";
import { cn } from "@/lib/utils";

/** Story bubbles on Home. Content lives in src/content/stories.ts; only the emoji is set here. */
const STORY_BUBBLES = [
  { id: "story-myth-of-the-day", emoji: "🧠" },
  { id: "story-scam-shield", emoji: "🛡️" },
  { id: "story-market-explained", emoji: "📈" },
  { id: "story-salary-day", emoji: "💰" },
] as const;

export function HomeScreen() {
  const router = useRouter();
  const hydrated = useHydrated();
  const onboardedAt = useAppStore((s) => s.onboardedAt);
  const answers = useAppStore((s) => s.answers);
  const kiwis = useAppStore((s) => s.kiwis);
  const hearts = useAppStore((s) => s.hearts);
  const progress = useAppStore((s) => s.progress);

  // Returning users only. First-time visitors start at onboarding.
  useEffect(() => {
    if (hydrated && !onboardedAt) router.replace("/start");
  }, [hydrated, onboardedAt, router]);

  // Retry any writes that were deferred while offline.
  useEffect(() => {
    if (hydrated) void flushSync();
  }, [hydrated]);

  if (!hydrated || !onboardedAt) {
    // Shown until the device copy loads. It holds no personal data, and its heading is in the server HTML,
    // so the first paint is fast (Largest Contentful Paint) without flashing someone else's progress.
    return (
      <div className="bg-surface-2 min-h-dvh px-4 pt-6" aria-busy="true">
        <h1 className="text-forest-900 font-display text-5xl leading-[0.95] uppercase">
          Your learning home
        </h1>
        <p className="text-forest-600 mt-2 text-sm">Loading your progress…</p>
      </div>
    );
  }

  const name = answers.name ?? "friend";
  const path = pathFor(answers);

  // SIP path progress. The spec's path has five lessons, so the meter stays low until Phase 6 adds the rest.
  const sipIds = PATH_LESSONS["sip-path"];
  const completedSip = sipIds.filter((id) => progress[id]?.completed);
  const sipDone = completedSip.length;
  const nextSipLessonId =
    sipIds.find((id) => !progress[id]?.completed && LESSONS[id]) ?? "sip-habit-not-hype";
  const quizAccuracy =
    completedSip.length === 0
      ? 0
      : completedSip.reduce((sum, id) => sum + (progress[id]?.bestScore ?? 0), 0) /
        completedSip.length /
        100;
  const readiness = readinessScore({
    sipLessonsDone: sipDone,
    sipLessonsTotal: SIP_TOTAL,
    checklistConfirmed: 0,
    checklistTotal: 4,
    quizAccuracy,
  });

  return (
    <div className="space-y-6 px-4 pt-2 pb-6">
      <header className="space-y-1">
        <p className="text-ink-500 text-sm">
          {greetingForIst()}, {name} ☀️
        </p>
        <p className="sr-only">
          Hearts {hearts}, kiwis {kiwis}
        </p>
      </header>

      <section aria-label="Stories" className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-1">
        {STORY_BUBBLES.map((bubble) => {
          const story = getStory(bubble.id);
          if (!story) return null;
          return (
            <Link
              key={bubble.id}
              href={`/story/${story.id}`}
              className="text-forest-700 flex shrink-0 flex-col items-center gap-1.5 text-xs font-semibold"
            >
              <span className="flex size-16 items-center justify-center rounded-full bg-white text-2xl ring-[3px] ring-lime-500">
                <span aria-hidden="true">{bubble.emoji}</span>
              </span>
              <span className="w-20 text-center leading-tight">{story.title}</span>
            </Link>
          );
        })}
      </section>

      <JourneyCard
        pathTitle={PATH_TITLES[path]}
        done={sipDone}
        total={SIP_TOTAL}
        nextLessonId={nextSipLessonId}
      />

      <div className="space-y-4">
        <PaydayCard payday={answers.payday} />
        <ReadinessCard score={readiness} pathDone={sipDone === sipIds.length} />
        <MythCard />
      </div>
    </div>
  );
}

function JourneyCard({
  pathTitle,
  done,
  total,
  nextLessonId,
}: {
  pathTitle: string;
  done: number;
  total: number;
  nextLessonId: string;
}) {
  return (
    <Glass className="bg-forest-700 relative overflow-hidden p-6">
      <Spotlight size={96} className="absolute -top-2 -right-2 opacity-90" />
      <p className="text-xs font-semibold tracking-widest text-lime-300 uppercase">
        Your personal journey
      </p>
      <h2 className="font-display mt-2 max-w-52 text-3xl leading-[0.95] uppercase">{pathTitle}</h2>
      <p className="mt-2 text-sm text-white/75">
        {done} of {total} lessons
      </p>
      <Link href={`/lesson/${nextLessonId}`} className="mt-5 inline-flex">
        <LimeButton>Continue · 4 min</LimeButton>
      </Link>
    </Glass>
  );
}

function PaydayCard({ payday }: { payday?: number }) {
  const setPayday = useAppStore((s) => s.setPayday);
  const [draft, setDraft] = useState("");

  if (!payday) {
    return (
      <SmartCard title="Set your payday">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const n = Number(draft);
            if (Number.isInteger(n) && n >= 1 && n <= 31) setPayday(n);
          }}
        >
          <label className="sr-only" htmlFor="payday">
            Salary day of the month
          </label>
          <input
            id="payday"
            inputMode="numeric"
            value={draft}
            onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 2))}
            placeholder="Day 1–31"
            className="rounded-pill border-forest-700/20 h-11 flex-1 border px-4"
          />
          <button
            type="submit"
            className="rounded-pill bg-forest-700 h-11 px-5 font-semibold text-white"
          >
            Save
          </button>
        </form>
      </SmartCard>
    );
  }

  const days = daysUntilPayday(payday);
  return (
    <SmartCard
      title={days === 0 ? "Payday is today" : `Payday in ${days} day${days === 1 ? "" : "s"}`}
    >
      <p className="text-ink-500 text-sm">Plan it in 60 seconds.</p>
      <Link
        href="/tools"
        className="text-forest-700 mt-2 inline-block font-semibold underline underline-offset-4"
      >
        Open the salary-day splitter →
      </Link>
    </SmartCard>
  );
}

function ReadinessCard({ score, pathDone }: { score: number; pathDone: boolean }) {
  return (
    <SmartCard title="First-SIP readiness">
      <div className="flex items-center gap-4">
        <div
          role="meter"
          aria-label="First-SIP readiness"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={score}
          className="grid size-16 place-items-center rounded-full bg-[conic-gradient(var(--color-lime-500)_calc(var(--p)*1%),var(--color-lime-100)_0)]"
          style={{ "--p": score } as React.CSSProperties}
        >
          <span className="grid size-12 place-items-center rounded-full bg-white text-sm font-bold tabular-nums">
            {score}%
          </span>
        </div>
        <p className={cn("text-ink-500 text-sm", score >= 80 && "text-forest-700 font-semibold")}>
          {pathDone
            ? "Path complete. Readiness is a guide, not a pass mark."
            : "Finish the SIP path to build your readiness."}
        </p>
      </div>
    </SmartCard>
  );
}

function MythCard() {
  const [flipped, setFlipped] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={flipped}
      onClick={() => setFlipped((v) => !v)}
      className="rounded-card shadow-card w-full bg-white p-5 text-left"
    >
      <SectionTag>{flipped ? "Fact" : "Myth"}</SectionTag>
      <p className="text-forest-700 mt-3 text-sm">
        {flipped
          ? "Some fund houses accept small monthly SIPs from first-time investors. Conditions apply."
          : "You need lakhs to start investing."}
      </p>
      <p className="text-ink-500 mt-2 text-xs">Tap to flip</p>
    </button>
  );
}

function SmartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-card shadow-card bg-white p-5">
      <h2 className="font-display text-forest-700 text-2xl leading-[0.95] uppercase">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
