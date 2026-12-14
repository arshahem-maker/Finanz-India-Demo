"use client";

import { useState } from "react";
import { Flag, Share2, X } from "lucide-react";
import { ProgressBar } from "./progress-bar";
import { FzButton } from "./button";
import { BottomSheet } from "./bottom-sheet";
import { StatPill } from "./stat-pill";

// Lesson top row (§8.11): close (asks before quitting), report, share, progress and hearts.
export function LessonHeader({
  progress,
  hearts,
  onQuit,
  onReport,
  onShare,
}: {
  progress: number;
  hearts: number;
  onQuit: () => void;
  onReport: () => void;
  onShare: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const iconBtn = "grid size-9 place-items-center rounded-full bg-chip text-ink";
  return (
    <div className="px-5 pt-3">
      <div className="flex items-center gap-2">
        <button type="button" aria-label="Close lesson" className={iconBtn} onClick={() => setConfirming(true)}>
          <X className="size-[18px]" aria-hidden />
        </button>
        <button type="button" aria-label="Report this card" className={iconBtn} onClick={onReport}>
          <Flag className="size-[18px]" aria-hidden />
        </button>
        <button type="button" aria-label="Share this card" className={iconBtn} onClick={onShare}>
          <Share2 className="size-[18px]" aria-hidden />
        </button>
        <div className="flex-1 px-2">
          <ProgressBar value={progress} label="Lesson progress" />
        </div>
        <StatPill icon="green-heart" value={hearts} label="hearts" />
      </div>
      <BottomSheet open={confirming} onClose={() => setConfirming(false)} title="Quit the lesson?">
        <p className="mb-5 text-[16px] leading-6 text-ink-2">Your progress in this lesson will be lost.</p>
        <div className="flex flex-col gap-3">
          <FzButton onClick={() => setConfirming(false)} className="w-full">
            Keep learning
          </FzButton>
          <FzButton variant="secondary" onClick={onQuit} className="w-full">
            Quit
          </FzButton>
        </div>
      </BottomSheet>
    </div>
  );
}
