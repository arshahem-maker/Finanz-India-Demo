"use client";

import Link from "next/link";

import { FzButton } from "@/components/fz";
import { qualifyingLessons, RADAR_UNLOCK_AT, radarUnlockEnabled } from "@/lib/radar-unlock";
import { useAppStore } from "@/lib/store/app-store";

/** Progress towards the Radar, then the one-time choice to switch it on now or later. */
export function RadarUnlockCard() {
  const done = useAppStore((s) => qualifyingLessons(s.progress));
  const choice = useAppStore((s) => s.radarChoice);
  const setChoice = useAppStore((s) => s.setRadarChoice);
  if (!radarUnlockEnabled()) return null;

  const unlocked = done >= RADAR_UNLOCK_AT;
  return (
    <section aria-label="Radar" className="rounded-card bg-surface p-5 shadow-soft">
      {!unlocked ? (
        <>
          <p className="text-[17px] font-semibold text-ink">
            Radar: {done} of {RADAR_UNLOCK_AT} lessons
          </p>
          <p className="mt-1 text-[14px] text-ink-3">Lessons from every path count, each one once.</p>
          <Link href="/academy" className="mt-2 inline-block text-[14px] font-semibold text-grass underline">
            Choose another lesson
          </Link>
        </>
      ) : choice === "active" ? (
        <p role="status" className="text-[15px] font-semibold text-ink">
          Radar is switched on. Its screen arrives in a later release.
        </p>
      ) : (
        <>
          <p className="text-[17px] font-semibold text-ink">
            {choice === "later" ? "Radar is waiting for you" : "You unlocked the Radar"}
          </p>
          <p className="mt-1 text-[14px] text-ink-3">You finished {done} lessons.</p>
          <div className="mt-3 flex gap-3">
            <FzButton className="flex-1" onClick={() => setChoice("active")}>
              Activate
            </FzButton>
            {choice === null ? (
              <FzButton variant="secondary" className="flex-1" onClick={() => setChoice("later")}>
                Later
              </FzButton>
            ) : null}
          </div>
        </>
      )}
    </section>
  );
}
