"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { LimeButton } from "@/components/brand/lime-button";
import { practiceSet, isPracticeCorrect, type PracticeItem } from "@/lib/practice";
import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";
import { cn } from "@/lib/utils";

interface Answered {
  item: PracticeItem;
  choiceId: string;
  correct: boolean;
}

/** Three questions from completed lessons. Each right answer refills one heart. */
export function PracticeSession({ backLessonId }: { backLessonId: string | null }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const progress = useAppStore((s) => s.progress);
  const mode = useAppStore((s) => s.mode);
  const reconcile = useAppStore((s) => s.reconcile);
  const setMode = useAppStore((s) => s.setMode);
  const addPracticeHearts = useAppStore((s) => s.addPracticeHearts);

  const [answered, setAnswered] = useState<Answered[]>([]);
  const [pick, setPick] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);

  if (!hydrated) return <div aria-hidden="true" className="bg-surface-2 min-h-dvh" />;

  const completedIds = Object.keys(progress).filter((id) => progress[id]?.completed);
  const items = practiceSet(completedIds, completedIds.length);

  if (items.length === 0) {
    return (
      <Shell>
        <h1 className="font-display text-forest-900 text-4xl uppercase">Nothing to practise yet</h1>
        <p className="text-ink-500 max-w-xs">
          Finish a lesson first. Its questions come back here.
        </p>
        <Link href="/home" className="text-forest-900 font-semibold underline">
          Back to Home
        </Link>
      </Shell>
    );
  }

  const index = answered.length;
  const current = items[index];

  async function finish(all: Answered[]) {
    const correct = all.filter((a) => a.correct).length;
    const total = all.length;
    if (mode === "cloud") {
      setSaving(true);
      try {
        const res = await fetch("/api/hearts/practice", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            answers: all.map((a) => ({
              lessonId: a.item.lessonId,
              questionId: a.item.quiz.id,
              choiceId: a.choiceId,
            })),
          }),
        });
        if (res.status === 401) {
          setMode("local");
          toast("Offline demo mode: progress is saved on this device.");
          addPracticeHearts(correct);
        } else if (res.ok) {
          const body = (await res.json()) as { stats: { kiwis: number; hearts: number } };
          reconcile(body.stats);
        } else {
          toast("Could not save your practice. Try again.");
          setSaving(false);
          return;
        }
      } catch {
        toast("Could not save your practice. Try again.");
        setSaving(false);
        return;
      }
      setSaving(false);
    } else {
      addPracticeHearts(correct);
    }
    setResult({ correct, total });
  }

  function choose(choiceId: string) {
    if (pick) return;
    setPick(choiceId);
  }

  function next() {
    if (!pick || !current) return;
    const entry: Answered = {
      item: current,
      choiceId: pick,
      correct: isPracticeCorrect(current, pick),
    };
    const all = [...answered, entry];
    setPick(null);
    setAnswered(all);
    if (all.length === items.length) void finish(all);
  }

  if (result) {
    return (
      <Shell>
        <h1 className="font-display text-forest-900 text-4xl uppercase">
          {result.correct} of {result.total} right
        </h1>
        <p className="text-ink-500 max-w-xs">
          Each right answer gave you a heart back, up to five.
        </p>
        {backLessonId ? (
          <LimeButton onClick={() => router.push(`/lesson/${backLessonId}`)}>
            Back to lesson
          </LimeButton>
        ) : (
          <LimeButton onClick={() => router.push("/home")}>Back to Home</LimeButton>
        )}
      </Shell>
    );
  }

  if (!current) return null;
  const chosen = current.quiz.options.find((o) => o.id === pick);
  const isLast = index === items.length - 1;

  return (
    <Shell>
      <p className="text-forest-900 text-sm font-semibold">
        Question {index + 1} of {items.length}
      </p>
      <h1 className="font-display text-forest-900 text-3xl uppercase">{current.quiz.title}</h1>
      <p className="text-ink-500 max-w-sm">{current.quiz.question}</p>
      <ul className="flex w-full max-w-sm flex-col gap-2">
        {current.quiz.options.map((o) => {
          const revealed = pick !== null;
          return (
            <li key={o.id}>
              <button
                type="button"
                disabled={saving}
                aria-pressed={pick === o.id}
                onClick={() => choose(o.id)}
                className={cn(
                  "border-forest-900 text-forest-900 w-full rounded-2xl border-2 bg-white px-4 py-3 text-left font-semibold",
                  revealed && o.correct && "bg-lime-100",
                  pick === o.id && !o.correct && "border-dashed",
                )}
              >
                {o.label}
              </button>
            </li>
          );
        })}
      </ul>
      {chosen ? (
        <p role="status" className="text-forest-900 max-w-sm text-sm">
          {chosen.feedback}
        </p>
      ) : null}
      {pick ? (
        <LimeButton onClick={next} loading={saving}>
          {isLast ? "See my result" : "Next question"}
        </LimeButton>
      ) : null}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <section className="bg-surface-2 flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      {children}
    </section>
  );
}
