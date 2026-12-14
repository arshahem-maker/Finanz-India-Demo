"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import { DisclosureLine, Emoji, FzButton } from "@/components/fz";
import type { EmojiName } from "@/content/emoji-manifest";
import { leaderboard, partyEndIst, secondsUntil } from "@/lib/kiwi-party";
import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";

const AVATARS: EmojiName[] = ["zany-face", "nerd-face", "thinking-face", "hugging-face", "party-popper"];
const LESSONS_TO_UNLOCK = 2;

/** Kiwi Party (MASTER_PROMPT_V2 §9.9): a weekly challenge with a countdown and a demo leaderboard. */
export function KiwiParty() {
  const hydrated = useHydrated();
  const kiwis = useAppStore((s) => s.kiwis);
  const progress = useAppStore((s) => s.progress);
  const reduced = useReducedMotion();
  const [now, setNow] = useState<Date | null>(null);

  // The clock starts on the first tick (one second in), so the server and first client render match.
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const completed = Object.values(progress).filter((p) => p.completed).length;
  const unlocked = completed >= LESSONS_TO_UNLOCK;
  const end = now ? partyEndIst(now) : null;
  const left = now && end ? secondsUntil(end, now) : 0;
  const days = Math.floor(left / 86400);
  const hh = String(Math.floor((left % 86400) / 3600)).padStart(2, "0");
  const mm = String(Math.floor((left % 3600) / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className="flex flex-col gap-5 pb-6">
      <section className="relative isolate overflow-hidden rounded-tile bg-[linear-gradient(180deg,var(--color-forest-deep),var(--color-forest-black))] px-6 pb-8 pt-6 text-center text-surface">
        <div className="relative mx-auto h-16" aria-hidden>
          {(["balloon", "party-popper", "balloon"] as EmojiName[]).map((icon, i) => (
            <motion.span
              key={i}
              className="absolute top-0"
              style={{ left: `${28 + i * 22}%` }}
              animate={reduced ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: i * 0.7 }}
            >
              <Emoji name={icon} size={44} />
            </motion.span>
          ))}
        </div>
        <h1 className="font-display mt-6 text-[36px] leading-[40px] uppercase text-surface">
          Kiwi <span className="text-lime">party</span>
        </h1>
        <p className="mt-3 text-[15px] text-surface/80" suppressHydrationWarning>
          {hydrated && end ? (
            days > 0 ? `Ends Sunday 23:59 IST · ${days}d ${hh}:${mm}:${ss} left` : `Ends Sunday 23:59 IST · ${hh}:${mm}:${ss} left`
          ) : (
            "Ends Sunday 23:59 IST"
          )}
        </p>
      </section>

      <section aria-labelledby="challenge" className="rounded-card bg-surface p-5 shadow-soft">
        <h2 id="challenge" className="text-[20px] font-bold text-ink">This week&apos;s challenge</h2>
        <p className="mt-1 text-[16px] leading-6 text-ink-2">10 questions, 2× kiwis.</p>
        {unlocked ? (
          <Link href="/review" className="mt-4 block">
            <FzButton className="w-full">Join the party</FzButton>
          </Link>
        ) : (
          <div className="mt-4">
            <FzButton className="w-full" disabled>
              Unlocks after {LESSONS_TO_UNLOCK} lessons
            </FzButton>
            <p className="mt-2 text-[14px] text-ink-3">
              You have finished {completed} so far.
            </p>
          </div>
        )}
      </section>

      <section aria-labelledby="board" className="rounded-card bg-surface p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 id="board" className="text-[20px] font-bold text-ink">Leaderboard</h2>
          <span className="rounded-pill border border-ink-3 px-2.5 py-0.5 text-[12px] font-semibold text-ink-3">Demo players</span>
        </div>
        <ol className="mt-4 flex flex-col gap-2">
          {leaderboard(kiwis).map((row, i) => (
            <li
              key={`${row.rank}-${row.name}`}
              className={`flex items-center gap-3 rounded-[14px] px-3 py-2 ${row.isYou ? "bg-lime-tint" : ""}`}
              aria-current={row.isYou ? "true" : undefined}
            >
              <span className="w-6 text-right text-[15px] font-bold text-ink-3">{row.rank}</span>
              <span className="grid size-9 place-items-center rounded-full bg-chip">
                <Emoji name={AVATARS[i % AVATARS.length]} size={24} />
              </span>
              <span className="flex-1 text-[16px] font-semibold text-ink">{row.name}</span>
              <span className="flex items-center gap-1 text-[15px] font-semibold text-ink-2">
                {row.kiwis.toLocaleString("en-IN")} <Emoji name="kiwi" size={18} />
              </span>
            </li>
          ))}
        </ol>
      </section>

      <DisclosureLine />
    </div>
  );
}
