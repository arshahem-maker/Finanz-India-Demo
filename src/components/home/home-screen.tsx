"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { RadarUnlockCard } from "@/components/home/radar-unlock-card";
import { StreakSheet } from "@/components/home/streak-sheet";
import { useRouter } from "next/navigation";

import { BottomSheet, Callout, DisclosureLine, Emoji, HomeTile, JourneyCard, StoryBubble, type StoryTint } from "@/components/fz";
import { learningJourney } from "@/lib/learning-journey";
import { flushSync } from "@/lib/store/sync";
import { flushLessonSync } from "@/lib/store/lesson-sync";
import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";
import type { EmojiName } from "@/content/emoji-manifest";

// Story bubbles (decision D7): four stories, as in MASTER_PROMPT_V2 §10.4.
const STORY_BUBBLES: { id: string; label: string; icon: EmojiName; tint: StoryTint }[] = [
  { id: "story-market-explained", label: "Your news", icon: "newspaper", tint: "mint" },
  { id: "story-scam-shield", label: "Curiosity", icon: "crystal-ball", tint: "peach" },
  { id: "story-myth-of-the-day", label: "Top & Flop", icon: "top-hat", tint: "lilac" },
  { id: "story-global", label: "Global", icon: "globe-asia", tint: "sky" },
];

/** Home (MASTER_PROMPT_V2 §9.4): stories, the journey card, three tiles, then the myth of the day. */
export function HomeScreen() {
  const router = useRouter();
  const hydrated = useHydrated();
  const reduced = useReducedMotion();
  const onboardedAt = useAppStore((s) => s.onboardedAt);
  const kiwis = useAppStore((s) => s.kiwis);
  const hearts = useAppStore((s) => s.hearts);
  const progress = useAppStore((s) => s.progress);
  const answers = useAppStore((s) => s.answers);
  const streak = useAppStore((s) => s.streak);
  // The presenter’s step 4 opens Home with ?streak=1, which shows the streak sheet. The sheet is only
  // rendered after hydration, so reading the query once on mount cannot cause a markup mismatch.
  const [streakOpen, setStreakOpen] = useState(() =>
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("streak") === "1",
  );
  const pendingLessons = useAppStore((s) => s.pendingLessons);
  const pendingOnboarding = useAppStore((s) => s.pending);
  const activePath = useAppStore((s) => s.activePath);

  // Returning users only. First-time visitors start at the splash.
  useEffect(() => {
    if (hydrated && !onboardedAt) router.replace("/");
  }, [hydrated, onboardedAt, router]);

  // Retry any writes that were deferred while offline.
  useEffect(() => {
    if (hydrated) {
      void flushSync();
      void flushLessonSync();
    }
  }, [hydrated]);

  if (!hydrated || !onboardedAt) {
    // Shown until the device copy loads. It holds no personal data.
    // Skeleton in the shape of Home, so the page does not jump when the device copy arrives (MASTER_PROMPT_V2 §12.5).
    return (
      <div aria-busy="true" aria-label="Loading your progress" className="flex flex-col gap-6 px-5 pt-2">
        <div className="flex gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="size-[84px] shrink-0 animate-pulse rounded-full bg-chip" />
          ))}
        </div>
        <div className="h-[380px] animate-pulse rounded-tile bg-forest-deep/20" />
        <div className="flex gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[150px] flex-1 animate-pulse rounded-card bg-chip" />
          ))}
        </div>
      </div>
    );
  }

  const journey = learningJourney(answers, progress, activePath);
  const buttonLabel = journey.complete ? "See what's next" : journey.done === 0 ? "Start your journey!" : "Continue your journey";

  return (
    <div className="flex flex-col gap-6 px-5 pb-6 pt-2">
      <p className="sr-only">
        Hearts {hearts}, kiwis {kiwis}
      </p>
      {pendingOnboarding.length > 0 && process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE !== "true" ? (
        <p role="status" className="rounded-card bg-callout p-3 text-[14px] text-forest">
          Your onboarding is saved on this device and awaiting confirmation.{" "}
          <button className="font-semibold underline" onClick={() => void flushSync()}>Retry</button>
        </p>
      ) : null}
      {pendingLessons.length > 0 ? (
        <p role="status" className="rounded-card bg-callout p-3 text-[14px] text-forest">
          {pendingLessons.length} lesson(s) saved on this device and awaiting confirmation.{" "}
          <button className="font-semibold underline" onClick={() => void flushLessonSync()}>Retry</button>
        </p>
      ) : null}

      <section aria-label="Stories" className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-1">
        {STORY_BUBBLES.map((bubble, index) => (
          <motion.div
            key={bubble.id}
            initial={reduced ? false : { scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: reduced ? 0 : 0.1 + index * 0.06, duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <StoryBubble
              label={bubble.label}
              icon={bubble.icon}
              tint={bubble.tint}
              badge={bubble.id === "story-market-explained"}
              onOpen={() => router.push(`/story/${bubble.id}`)}
            />
          </motion.div>
        ))}
      </section>

      <JourneyCard
        title="Your personal path"
        caption={`${journey.done} of ${journey.total} lessons`}
        buttonLabel={buttonLabel}
        href={journey.nextHref}
      />

      <RadarUnlockCard />

      <div className="flex gap-3">
        <motion.div className="flex flex-1" initial={reduced ? false : { y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: reduced ? 0 : 0.3, duration: 0.25 }}>
        <HomeTile
          onOpen={() => setStreakOpen(true)}
          icon="fire"
          label="Streak"
          badge={<span className="inline-flex items-center gap-1 rounded-pill bg-chip px-2 py-0.5 text-[14px] font-bold text-ink">{streak.count}<Emoji name="fire" size={16} /></span>}
        />
        </motion.div>
        <motion.div className="flex flex-1" initial={reduced ? false : { y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: reduced ? 0 : 0.34, duration: 0.25 }}>
          <HomeTile href="/review" icon="brain" label="Review" />
        </motion.div>
        <motion.div className="flex flex-1" initial={reduced ? false : { y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: reduced ? 0 : 0.38, duration: 0.25 }}>
          <HomeTile href="/kiwi-party" icon="balloon" label="Kiwi party" />
        </motion.div>
      </div>

      <StreakSheet open={streakOpen} onClose={() => setStreakOpen(false)} count={streak.count} best={streak.best} />

      <MythCard />

      <DisclosureLine />
    </div>
  );
}

function MythCard() {
  const [flipped, setFlipped] = useState(false);
  const [open, setOpen] = useState(false);
  return (
    <section className="rounded-card bg-surface p-5 shadow-soft">
      <p className="text-[13px] font-bold uppercase tracking-wide text-ink-3">{flipped ? "Fact" : "Myth of the day"}</p>
      <p className="mt-2 text-[17px] font-semibold leading-6 text-ink">
        {flipped
          ? "Some fund houses accept small monthly SIPs from first-time investors. Conditions apply."
          : "You need lakhs to start investing."}
      </p>
      <div className="mt-3 flex items-center gap-4">
        <button type="button" aria-pressed={flipped} onClick={() => setFlipped((v) => !v)} className="text-[14px] font-semibold text-grass underline">
          {flipped ? "Show the myth" : "Show the fact"}
        </button>
        <button type="button" onClick={() => setOpen(true)} className="text-[14px] font-semibold text-grass underline">
          Why?
        </button>
      </div>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Why this matters">
        <Callout>Myths about money spread fast. Ask for the full record before you believe one example.</Callout>
      </BottomSheet>
    </section>
  );
}
