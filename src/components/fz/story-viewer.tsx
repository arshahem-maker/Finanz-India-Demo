"use client";

import { useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";

const AUTO_ADVANCE_MS = 6000;

// Full-screen story (§8.6): segmented bars, tap left/right, hold to pause, auto-advance every 6 s.
export function StoryViewer({
  cards,
  onClose,
  onFinish,
}: {
  cards: ReactNode[];
  onClose: () => void;
  onFinish?: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const last = cards.length - 1;

  useEffect(() => {
    if (paused) return;
    const id = window.setTimeout(() => {
      if (index >= last) {
        onFinish?.();
        onClose();
        return;
      }
      setIndex((i) => i + 1);
    }, AUTO_ADVANCE_MS);
    return () => window.clearTimeout(id);
  }, [index, last, paused, onClose, onFinish]);

  const next = () => {
    if (index >= last) {
      onFinish?.();
      onClose();
    } else setIndex((i) => i + 1);
  };
  const prev = () => setIndex((i) => Math.max(0, i - 1));

  return (
    <div role="dialog" aria-modal="true" aria-label="Story" className="fixed inset-0 z-50 flex flex-col bg-forest-night text-surface">
      <div className="flex gap-1 px-3 pt-3" aria-hidden>
        {cards.map((_, i) => (
          <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
            <span
              key={`${i}-${index}`}
              className={`block h-full bg-surface ${i < index ? "w-full" : i === index ? "animate-[story-fill_6s_linear_forwards]" : "w-0"}`}
              style={paused && i === index ? { animationPlayState: "paused" } : undefined}
            />
          </span>
        ))}
      </div>
      <div className="flex items-center justify-end px-4 pt-3">
        <button type="button" onClick={onClose} aria-label="Close story" className="grid size-9 place-items-center rounded-full bg-white/15">
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <div
        className="relative flex-1 overflow-y-auto px-6 pb-10 pt-4"
        onPointerDown={() => setPaused(true)}
        onPointerUp={() => setPaused(false)}
        onPointerLeave={() => setPaused(false)}
      >
        {cards[index]}
        <button type="button" aria-label="Previous card" onClick={prev} className="absolute inset-y-0 left-0 w-1/3" />
        <button type="button" aria-label="Next card" onClick={next} className="absolute inset-y-0 right-0 w-2/3" />
      </div>
    </div>
  );
}
