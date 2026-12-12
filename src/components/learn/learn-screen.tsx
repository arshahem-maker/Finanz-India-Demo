"use client";

import Link from "next/link";
import { Check, Circle } from "lucide-react";

import { LESSONS, PATH_LESSONS } from "@/content/lessons";
import { PATH_TITLES, type PathId } from "@/content/personalization";
import { useAppStore } from "@/lib/store/app-store";

const PATH_ORDER: PathId[] = ["sip-path", "salary-path", "safety-path", "credit-path", "shield-path"];

/** Path map: every path, its lessons in order, and progress from this device. */
export function LearnScreen() {
  const progress = useAppStore((s) => s.progress);
  const completed = (id: string) => progress[id]?.completed === true;

  return (
    <div className="space-y-6 px-4 pb-8 pt-4">
      <header>
        <h1 className="text-forest-900 font-display text-3xl uppercase">Learn</h1>
        <p className="text-forest-600 mt-1 text-sm">Short lessons, 3 to 5 minutes each. Education only.</p>
      </header>

      {PATH_ORDER.map((pathId) => {
        const ids = (PATH_LESSONS[pathId] ?? []).filter((id) => LESSONS[id]);
        if (ids.length === 0) return null;
        const done = ids.filter(completed).length;
        return (
          <section key={pathId} aria-labelledby={`path-${pathId}`} className="rounded-card shadow-card bg-white p-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id={`path-${pathId}`} className="text-forest-900 font-display text-lg uppercase">
                {PATH_TITLES[pathId]}
              </h2>
              <span className="text-forest-600 text-xs">
                {done} of {ids.length}
              </span>
            </div>
            <ol className="mt-3 space-y-2">
              {ids.map((id) => {
                const lesson = LESSONS[id];
                const isDone = completed(id);
                return (
                  <li key={id}>
                    <Link
                      href={`/lesson/${id}`}
                      className="text-forest-800 hover:bg-lime-50 flex items-center gap-3 rounded-lg px-2 py-2 text-sm"
                    >
                      {isDone ? (
                        <Check aria-hidden="true" className="size-4 text-lime-600" />
                      ) : (
                        <Circle aria-hidden="true" className="text-forest-300 size-4" />
                      )}
                      <span className="flex-1">{lesson.title}</span>
                      <span className="sr-only">{isDone ? "completed" : "not started"}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
