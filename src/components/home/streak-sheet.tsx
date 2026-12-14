"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import { BottomSheet, Emoji, FzButton } from "@/components/fz";
import { shareImage } from "@/lib/share";
import { fzToast } from "@/components/fz/toast";

// Streak screen (MASTER_PROMPT_V2 §9.8, §11): the fire emoji ignites, the days fill with a 60 ms stagger, and the
// streak can be shared as a 1080 by 1920 image. The image route accepts days from 1 to 365.
export function StreakSheet({
  open,
  onClose,
  count,
  best,
}: {
  open: boolean;
  onClose: () => void;
  count: number;
  best: number;
}) {
  const reduced = useReducedMotion();
  const [busy, setBusy] = useState(false);
  const days = Math.min(Math.max(count, 0), 7);
  const shareDays = Math.min(Math.max(count, 1), 365);

  async function share() {
    setBusy(true);
    try {
      await shareImage("streak", String(shareDays), {}, "My Finanz streak");
    } catch {
      fzToast("fire", "The share image could not be made. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Your streak">
      <div className="flex flex-col items-center gap-4 text-center">
        <motion.div
          initial={reduced ? false : { scale: 0.6 }}
          animate={reduced ? undefined : { scale: [0.6, 1.1, 1] }}
          transition={{ duration: 0.5, type: "spring", stiffness: 300, damping: 18 }}
        >
          <Emoji name="fire" size={96} />
        </motion.div>
        <p className="text-[40px] leading-none font-bold text-ink tabular-nums">
          {count} {count === 1 ? "day" : "days"}
        </p>
        <p className="text-ink-2 text-[15px]">Best streak: {best} {best === 1 ? "day" : "days"}</p>
        <div className="flex gap-2" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <motion.span
              key={i}
              initial={reduced ? false : { scale: 0.4, opacity: 0.4 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: reduced ? 0 : i * 0.06, duration: 0.2 }}
              className={
                i < days
                  ? "bg-lime inline-block size-6 rounded-full"
                  : "bg-chip inline-block size-6 rounded-full"
              }
            />
          ))}
        </div>
        {count > 0 ? (
          <FzButton variant="primary" className="w-full" onClick={() => void share()} loading={busy}>
            Share your streak
          </FzButton>
        ) : (
          <p className="text-ink-2 text-[15px]">Finish a lesson today to start your streak.</p>
        )}
      </div>
    </BottomSheet>
  );
}
