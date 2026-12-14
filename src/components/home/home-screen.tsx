"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getStory } from "@/content/stories";

import { SectionTag } from "@/components/brand/section-tag";
import { Glass } from "@/components/brand/glass";
import { Spotlight } from "@/components/illustrations";
import { learningJourney } from "@/lib/learning-journey";
import { PATH_TITLES, type PathId } from "@/content/personalization";
import { daysUntilPayday, greetingForIst } from "@/lib/ist";
import { buildPaydayReviewIcs } from "@/lib/ics";
import { flushSync } from "@/lib/store/sync";
import { flushLessonSync } from "@/lib/store/lesson-sync";
import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";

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
  const pendingLessons = useAppStore((s) => s.pendingLessons);
  const pendingOnboarding = useAppStore((s) => s.pending);
  const activePath = useAppStore((s) => s.activePath);
  const setActivePath = useAppStore((s) => s.setActivePath);

  // Returning users only. First-time visitors start at onboarding.
  useEffect(() => {
    if (hydrated && !onboardedAt) router.replace("/start");
  }, [hydrated, onboardedAt, router]);

  // Retry any writes that were deferred while offline.
  useEffect(() => {
    if (hydrated) { void flushSync(); void flushLessonSync(); }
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
  const journey = learningJourney(answers, progress, activePath);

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

      {pendingOnboarding.length > 0 && process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE !== "true" && <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Your onboarding is saved on this device and awaiting confirmation. <button className="underline" onClick={() => void flushSync()}>Retry</button></p>}
      {pendingLessons.length > 0 && <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{pendingLessons.length} lesson(s) saved on this device and awaiting confirmation. An earlier session may be needed. <button className="underline" onClick={() => void flushLessonSync()}>Retry</button></p>}
      <JourneyCard {...journey} />
      <label className="text-forest-700 block text-sm font-semibold">
        Change learning path
        <select value={journey.path} onChange={(e) => setActivePath(e.target.value as PathId)} className="mt-1 block w-full rounded-lg border border-forest-700/20 bg-white p-3">
          {Object.entries(PATH_TITLES).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select>
      </label>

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

      <div className="space-y-4">
        <PaydayCard payday={answers.payday} />
        <MythCard />
      </div>
    </div>
  );
}

function JourneyCard({ title, done, total, nextHref, complete, path }: ReturnType<typeof learningJourney>) {
  return (
    <Glass className="bg-forest-700 relative overflow-hidden p-6">
      <Spotlight size={96} className="absolute -top-2 -right-2 opacity-90" />
      <p className="text-xs font-semibold tracking-widest text-lime-300 uppercase">
        Your personal journey
      </p>
      <h2 className="font-display mt-2 max-w-52 text-3xl leading-[0.95] uppercase">{title}</h2>
      <p className="mt-2 text-sm text-white/75">
        {done} of {total} lessons
      </p>
      <Link href={nextHref} className="rounded-pill bg-lime-500 text-forest-700 font-display mt-5 inline-flex min-h-12 items-center px-6 uppercase">
        {complete ? (path === "sip-path" ? "Explore a fictional offer" : "Explore more lessons") : "Continue learning"}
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
  function downloadReminder() {
    if (!payday) return;
    const file = buildPaydayReviewIcs(payday, new Date(), crypto.randomUUID());
    const url = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "finanz-review.ics"; anchor.click();
    URL.revokeObjectURL(url);
  }
  return (
    <SmartCard
      title={days === 0 ? "Payday is today" : `Payday in ${days} day${days === 1 ? "" : "s"}`}
    >
      <p className="text-ink-500 text-sm">Plan it in 60 seconds.</p>
      <Link
        href="/academy/practice/splitter?review=1"
        className="text-forest-700 mt-2 inline-block font-semibold underline underline-offset-4"
      >
        Open the salary-day splitter →
      </Link>
      {process.env.NEXT_PUBLIC_PAYDAY_REMINDER_ENABLED === "true" && <div className="mt-3"><button type="button" className="text-forest-700 text-sm font-semibold underline" onClick={downloadReminder}>Download a one-time review reminder</button><p className="text-ink-500 mt-1 text-xs">Your calendar app manages reminders. Days 29–31 use the last day in shorter months.</p></div>}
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
