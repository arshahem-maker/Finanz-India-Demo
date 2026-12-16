"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { showToast } from "@/lib/toast";

import { FzButton } from "@/components/fz/button";
import { practiceSet, isPracticeCorrect, type PracticeItem } from "@/lib/practice";
import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";
import { cn } from "@/lib/utils";
import { currentLessonOwner } from "@/lib/store/lesson-sync";

/**
 * Sends one practice result. The send time is taken here, outside the component, so the reply can be checked
 * against it: a reply older than a balance confirmed in the meantime (for example by another tab) is ignored.
 */
async function sendPractice(body: {
  operationId: string;
  expectedUserId: string;
  answers: { lessonId: string; questionId: string; choiceId: string }[];
}): Promise<{ res: Response; sentAt: number }> {
  const sentAt = Date.now();
  const res = await fetch("/api/hearts/practice", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return { res, sentAt };
}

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
  const addPracticeHearts = useAppStore((s) => s.addPracticeHearts);

  const [answered, setAnswered] = useState<Answered[]>([]);
  const [pick, setPick] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [owner, setOwner] = useState<string | null>(null);
  const operationId = useRef<string | null>(null);
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);

  useEffect(() => {
    let active = true;
    if (mode === "cloud" && process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE !== "true")
      void currentLessonOwner().then((id) => {
        if (active) setOwner(id);
      });
    return () => {
      active = false;
    };
  }, [mode]);

  if (!hydrated) return <div aria-hidden="true" className="bg-surface-2 min-h-dvh" />;

  const completedIds = Object.keys(progress).filter((id) => progress[id]?.completed);
  const items = practiceSet(completedIds, completedIds.length);

  if (items.length === 0) {
    return (
      <Shell>
        <h1 className="text-forest-900 text-4xl font-bold uppercase">Nothing to practise yet</h1>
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
    if (mode === "cloud" && process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE !== "true") {
      setSaving(true);
      setSaveError(false);
      try {
        if (!owner || (await currentLessonOwner()) !== owner) throw new Error("session changed");
        const { res, sentAt } = await sendPractice({
          operationId: (operationId.current ??= crypto.randomUUID()),
          expectedUserId: owner,
          answers: all.map((a) => ({
            lessonId: a.item.lessonId,
            questionId: a.item.quiz.id,
            choiceId: a.choiceId,
          })),
        });
        if (res.ok) {
          const body = (await res.json()) as { stats: { kiwis: number; hearts: number } };
          reconcile(body.stats, sentAt);
        } else {
          showToast("Could not save your practice. Try again.");
          setSaveError(true);
          setSaving(false);
          return;
        }
      } catch {
        showToast("Could not save your practice. Try again.");
        setSaveError(true);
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
        <h1 className="text-forest-900 text-4xl font-bold uppercase">
          {result.correct} of {result.total} right
        </h1>
        <p className="text-ink-500 max-w-xs">
          Each right answer gave you a heart back, up to five.
        </p>
        {backLessonId ? (
          <FzButton onClick={() => router.push(`/lesson/${backLessonId}`)}>Back to lesson</FzButton>
        ) : (
          <FzButton onClick={() => router.push("/home")}>Back to Home</FzButton>
        )}
      </Shell>
    );
  }

  if (!current)
    return (
      <Shell>
        <p role="status">
          {saving ? "Saving your practice…" : "Your practice has not been saved."}
        </p>
        {saveError && <FzButton onClick={() => void finish(answered)}>Retry saving</FzButton>}
        <Link className="underline" href="/home">
          Back to Home
        </Link>
      </Shell>
    );
  const chosen = current.quiz.options.find((o) => o.id === pick);
  const isLast = index === items.length - 1;

  return (
    <Shell>
      <p className="text-forest-900 text-sm font-semibold">
        Question {index + 1} of {items.length}
      </p>
      <h1 className="text-forest-900 text-3xl font-bold uppercase">{current.quiz.title}</h1>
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
        <FzButton onClick={next} loading={saving}>
          {isLast ? "See my result" : "Next question"}
        </FzButton>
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
