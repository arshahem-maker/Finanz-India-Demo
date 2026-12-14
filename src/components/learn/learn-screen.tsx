"use client";

import Link from "next/link";
import { Check, Circle, Play } from "lucide-react";
import { useState } from "react";

import { BottomSheet, ChoiceCard, DisclosureLine, Emoji, FzButton, LessonTitle, ProgressBar } from "@/components/fz";
import type { EmojiName } from "@/content/emoji-manifest";
import { LESSONS, PATH_LESSONS } from "@/content/lessons";
import { PATH_TITLES, type PathId } from "@/content/personalization";
import { currentPath, orderedPaths, PATH_ORDER } from "@/lib/learning-journey";
import { useAppStore } from "@/lib/store/app-store";

// One 3D emoji per path (decision in ADR-048).
const PATH_ICON: Record<PathId, EmojiName> = {
  "sip-path": "top-hat",
  "salary-path": "money-bag",
  "safety-path": "evergreen-tree",
  "credit-path": "credit-card",
  "shield-path": "warning",
};

/** Academy, Path tab (MASTER_PROMPT_V2 §9.5): the learning curve, the active path's lessons, other paths, change path. */
export function LearnScreen() {
  const progress = useAppStore((s) => s.progress);
  const answers = useAppStore((s) => s.answers);
  const activePath = useAppStore((s) => s.activePath);
  const setActivePath = useAppStore((s) => s.setActivePath);
  const [changing, setChanging] = useState(false);
  const current = currentPath(answers, activePath);
  const completed = (id: string) => progress[id]?.completed === true;
  const ordered = orderedPaths(answers, activePath);
  const currentIds = (PATH_LESSONS[current] ?? []).filter((id) => LESSONS[id]);
  const currentDone = currentIds.filter(completed).length;
  const nextId = currentIds.find((id) => !completed(id));

  return (
    <div className="flex flex-col gap-5 pb-8 pt-2">
      <section aria-labelledby="your-path" className="rounded-card bg-lime-tint p-5">
        <h2 id="your-path" className="text-[17px] font-semibold text-forest">Your personal path</h2>
        <PathCurve value={currentIds.length ? currentDone / currentIds.length : 0} />
      </section>

      <section aria-labelledby={`path-${current}`} className="rounded-card border-[1.5px] border-line bg-surface p-5">
        <div className="flex items-center gap-3">
          <Emoji name={PATH_ICON[current]} size={44} />
          <div className="min-w-0 flex-1">
            <h2 id={`path-${current}`} className="text-[18px] font-bold leading-6 text-ink">
              {PATH_TITLES[current]}
            </h2>
            <p className="text-[13px] text-ink-3">
              {currentDone} of {currentIds.length} lessons
            </p>
          </div>
        </div>
        <div className="mt-3">
          <ProgressBar value={currentIds.length ? currentDone / currentIds.length : 0} label={`${PATH_TITLES[current]} progress`} />
        </div>
        <ol className="mt-4 flex flex-col gap-1">
          {currentIds.map((id) => {
            const lesson = LESSONS[id];
            const isDone = completed(id);
            const isNext = id === nextId;
            return (
              <li key={id}>
                <Link href={`/lesson/${id}`} className="flex min-h-11 items-center gap-3 rounded-[12px] px-2 py-2 text-[15px] text-ink hover:bg-lime-tint">
                  {isDone ? (
                    <Check aria-hidden="true" className="size-5 shrink-0 text-check" />
                  ) : isNext ? (
                    <Play aria-hidden="true" className="size-5 shrink-0 text-forest" />
                  ) : (
                    <Circle aria-hidden="true" className="size-5 shrink-0 text-line-strong" />
                  )}
                  <span className="flex-1"><LessonTitle title={lesson.title} /></span>
                  <span className="text-[13px] text-ink-3">{lesson.minutes} min</span>
                  <span className="sr-only">{isDone ? "completed" : isNext ? "next" : "not started"}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {ordered
        .filter((pathId) => pathId !== current)
        .map((pathId) => {
          const ids = (PATH_LESSONS[pathId] ?? []).filter((id) => LESSONS[id]);
          if (ids.length === 0) return null;
          const done = ids.filter(completed).length;
          return (
            <section key={pathId} aria-labelledby={`path-${pathId}`} className="flex items-center gap-3 rounded-card border-[1.5px] border-line bg-surface p-4">
              <Emoji name={PATH_ICON[pathId]} size={40} />
              <div className="min-w-0 flex-1">
                <h2 id={`path-${pathId}`} className="text-[16px] font-bold text-ink">{PATH_TITLES[pathId]}</h2>
                <p className="text-[13px] text-ink-3">{done} of {ids.length} lessons</p>
                <div className="mt-2"><ProgressBar value={done / ids.length} label={`${PATH_TITLES[pathId]} progress`} /></div>
              </div>
            </section>
          );
        })}

      <FzButton variant="secondary" className="w-full" onClick={() => setChanging(true)}>
        Change path
      </FzButton>

      <DisclosureLine />

      <BottomSheet open={changing} onClose={() => setChanging(false)} title="Choose your path">
        <div className="flex flex-col gap-3">
          {PATH_ORDER.map((pathId) => (
            <ChoiceCard
              key={pathId}
              wide
              icon={PATH_ICON[pathId]}
              label={PATH_TITLES[pathId]}
              selected={pathId === current}
              onSelect={() => {
                setActivePath(pathId);
                setChanging(false);
              }}
            />
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}

/** A segmented control between Path and Practice (MASTER_PROMPT_V2 §9.5). */
export function SegmentedTabs({ active }: { active: "path" | "practice" }) {
  const tab = (href: string, label: string, on: boolean) => (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      className={`flex h-10 flex-1 items-center justify-center rounded-pill text-[15px] font-semibold ${on ? "bg-surface text-ink shadow-bubble" : "text-ink-3"}`}
    >
      {label}
    </Link>
  );
  return (
    <nav aria-label="Academy sections" className="flex gap-1 rounded-pill bg-chip p-1">
      {tab("/academy", "Path", active === "path")}
      {tab("/academy?tab=practice", "Practice", active === "practice")}
    </nav>
  );
}

/** The learning curve, light version: a lime line with a dot at the learner's position. */
function PathCurve({ value }: { value: number }) {
  // The dot sits on the straight chord from the curve's start (10, 70) to its end (290, 12).
  const v = Math.min(1, Math.max(0, value));
  const x = 10 + v * 280;
  const y = 70 - v * 58;
  return (
    <svg viewBox="0 0 300 90" className="mt-3 w-full overflow-visible" role="img" aria-label={`${Math.round(value * 100)}% of your path done`}>
      <path d="M10 70 C 90 68, 150 52, 290 12" fill="none" stroke="var(--color-lime)" strokeWidth={5} strokeLinecap="round" />
      <circle cx={x} cy={y} r={9} fill="var(--color-forest)" />
      <circle cx={x} cy={y} r={18} fill="none" stroke="var(--color-forest)" strokeOpacity={0.25} strokeWidth={3} />
    </svg>
  );
}
