"use client";

import { ListenButton } from "@/components/lesson/listen-button";
import {
  CtcCard,
  EmergencyCard,
  ExpenseCard,
  PayoffCard,
  SplitterCard,
} from "@/components/lesson/illustration-cards";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Sparkles, X } from "lucide-react";

import { SectionTag } from "@/components/brand/section-tag";
import { ConfettiBurst } from "@/components/motion/confetti-burst";
import { NumberTicker } from "@/components/motion/number-ticker";
import { Target } from "@/components/illustrations";
import { Callout, Emoji, FullScreenMoment, FzButton, LessonTitle, ProgressBar, QuizPill, StatPill as FzStatPill } from "@/components/fz";
import { StatPill } from "@/components/brand/stat-pill";
import { V2CardView } from "@/components/lesson/lesson-cards-v2";
import { getFact } from "@/content/facts";
import type { Lesson, LessonCard } from "@/content/schema";
import { awardForLessonCompletion, HEART_REFILL_MS, pathCompletionBonus } from "@/lib/gamification";
import { PATH_LESSONS } from "@/content/lessons/paths";
import { haptic } from "@/lib/haptics";
import { playSound } from "@/lib/sound";
import { shareImage } from "@/lib/share";
import { inrWords, formatINR } from "@/lib/money";
import { sipFutureValue, SIP_RATE_CHIPS } from "@/lib/sip";
import { useAppStore, EMPTY_DRAFT, type LessonDraft } from "@/lib/store/app-store";
import { currentLessonOwner, queueLessonSync } from "@/lib/store/lesson-sync";
import { ensureAnonymousSession } from "@/lib/supabase/anonymous";
import { useHydrated } from "@/lib/store/use-hydrated";
import { cn } from "@/lib/utils";
import { CardTransition } from "@/components/lesson/card-transition";
import { HeartLossBadge } from "@/components/lesson/heart-loss";

/** Stories reuse the player but record nothing: no progress, no kiwis, no server call. */
export function LessonPlayer({ lesson, story = false }: { lesson: Lesson; story?: boolean }) {
  const [introDone, setIntroDone] = useState(false);
  const router = useRouter();
  const hydrated = useHydrated();
  const hearts = useAppStore((s) => s.hearts);
  const [heartLoss, setHeartLoss] = useState(0);
  const heartsRefillAt = useAppStore((s) => s.heartsRefillAt);
  const name = useAppStore((s) => s.answers.name);
  const loseHeart = useAppStore((s) => s.loseHeart);
  const tickHearts = useAppStore((s) => s.tickHearts);
  const recordLesson = useAppStore((s) => s.recordLesson);
  const mode = useAppStore((s) => s.mode);
  const progress = useAppStore((s) => s.progress);

  // The lesson position lives in the store, so leaving or reloading resumes on the same card with the same
  // answers. A story is never resumed.
  const savedDraft = useAppStore((s) => s.lessonDrafts[lesson.id]);
  const saveLessonDraft = useAppStore((s) => s.saveLessonDraft);
  const [storyDraft, setStoryDraft] = useState<LessonDraft>(EMPTY_DRAFT);
  const draft = story ? storyDraft : (savedDraft ?? EMPTY_DRAFT);
  const updateDraft = (patch: (prev: LessonDraft) => Partial<LessonDraft>) => {
    if (story) setStoryDraft((prev) => ({ ...prev, ...patch(prev) }));
    else saveLessonDraft(lesson.id, patch);
  };
  // Content can change between visits: stay inside the lesson and drop answers to questions that are gone.
  const index = Math.min(draft.index, lesson.cards.length - 1);
  const attempts = draft.attempts.filter((a) => lesson.cards.some((c) => c.type === "quiz" && c.id === a.questionId));
  const polls = draft.polls;
  const [results, setResults] = useState<{ accuracy: number | null; kiwis: number } | null>(null);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [continueWithoutHearts, setContinueWithoutHearts] = useState(false);
  const [lessonOwner, setLessonOwner] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (mode === "cloud" && process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE !== "true") void currentLessonOwner()
      .then(async (owner) => owner ?? (await ensureAnonymousSession())?.id ?? null)
      .then((owner) => { if (active) setLessonOwner(owner); })
      .catch(() => { /* An unknown owner remains local; it is never attached to another session. */ });
    return () => { active = false; };
  }, [mode]);

  // Hearts refill by the clock. Re-check every 15 seconds while the lesson is open.
  useEffect(() => {
    tickHearts(Date.now());
    const id = window.setInterval(() => tickHearts(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, [tickHearts]);

  const total = lesson.cards.length;
  const card = lesson.cards[index];
  const answeredQuizIds = useMemo(() => new Set(attempts.map((a) => a.questionId)), [attempts]);

  if (!hydrated)
    return <div aria-hidden="true" className="bg-forest-700 min-h-dvh animate-pulse" />;

  const displayName = name ?? "friend";

  function next() {
    if (index >= total - 1) {
      void finish();
      return;
    }
    updateDraft(() => ({ index: index + 1 }));
  }

  async function finish() {
    const quizIds = lesson.cards
      .filter((c) => c.type === "quiz")
      .map((c) => (c as { id: string }).id);
    const firstTry = new Map<string, boolean>();
    for (const a of attempts) {
      if (!firstTry.has(a.questionId)) {
        const correct = isCorrect(lesson, a.questionId, a.choiceId);
        firstTry.set(a.questionId, correct);
      }
    }
    const correctFirst = [...firstTry.values()].filter(Boolean).length;
    const isFirstCompletion = useAppStore.getState().progress[lesson.id]?.completed !== true;
    const reward = awardForLessonCompletion({
      correctFirstTry: correctFirst,
      totalQuizzes: quizIds.length,
      isFirstCompletion,
    });
    const storeNow = useAppStore.getState();
    const pathBonus = pathCompletionBonus({
      isFirstCompletion,
      lessonId: lesson.id,
      // The bonus belongs to the lesson's own path, not to whichever path the learner has active now.
      pathLessonIds: PATH_LESSONS[lesson.pathId] ?? [],
      isCompleted: (id) => storeNow.progress[id]?.completed === true,
    });
    const kiwisEarned = reward.kiwis + pathBonus;
    const accuracy = quizIds.length === 0 ? null : Math.round((correctFirst / quizIds.length) * 100);

    if (story) {
      router.push("/home");
      return;
    }
    recordLesson(lesson.id, accuracy, kiwisEarned);
    setResults({ accuracy, kiwis: kiwisEarned });

    if (mode === "cloud" && process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE !== "true") {
      const state = useAppStore.getState();
      const checklists = lesson.cards.flatMap((card) => card.type === "checklist" ? [{
        id: card.id, version: 1 as const,
        items: card.items.flatMap((item) => {
          const status = state.checklists[`${lesson.id}:${card.id}:v1`]?.[item.id];
          return status ? [{ id: item.id, status }] : [];
        }),
      }] : []);
      queueLessonSync({ operationId: crypto.randomUUID(), lessonId: lesson.id, attempts, polls: Object.entries(polls).map(([id, optionId]) => ({ id, optionId })), checklists, userId: lessonOwner });
    }
  }

  function answerQuiz(questionId: string, choiceId: string) {
    updateDraft((prev) => ({ attempts: [...prev.attempts, { questionId, choiceId }] }));
    if (isCorrect(lesson, questionId, choiceId)) {
      haptic(12);
      playSound("ding");
    } else {
      haptic([30, 40, 30]);
      playSound("bonk");
      loseHeart(Date.now());
      setHeartLoss((n) => n + 1);
    }
  }

  // Lesson 1 opens on a dark "Ready to begin?" moment (MASTER_PROMPT_V2 §9.3).
  if (lesson.id === "welcome-to-finanz" && !introDone && !savedDraft && !results) {
    return (
      <FullScreenMoment
        headline="Ready to begin?"
        headlineClassName="text-lime"
        body="Start your journey into money: this first lesson walks you into investing, the Indian way."
        illustration={<Emoji name="rocket" size={120} />}
        action={
          <FzButton className="w-full" onClick={() => setIntroDone(true)}>
            Let&apos;s start!
          </FzButton>
        }
      />
    );
  }

  return (
    <div className="text-forest-700 relative flex min-h-dvh flex-col overflow-hidden bg-white">
      <header className="flex items-center gap-2 px-5 pt-3 pb-2">
        <button
          type="button"
          aria-label="Leave the lesson"
          onClick={() => setConfirmLeave(true)}
          className="grid size-9 shrink-0 place-items-center rounded-full bg-chip"
        >
          <X aria-hidden="true" className="size-4.5" />
        </button>
        <div className="flex-1 px-2">
          <ProgressBar value={results ? 1 : index / total} label="Lesson progress" />
        </div>
        <div className="relative">
          {/* Re-mounted on every lost heart, so the flash and the floating badge play again. */}
          <div key={heartLoss} className={heartLoss > 0 ? "animate-heart-flash rounded-pill" : undefined}>
            <FzStatPill icon="green-heart" value={hearts} label="hearts left" />
          </div>
          {heartLoss > 0 ? <HeartLossBadge key={heartLoss} /> : null}
        </div>
      </header>

      {!story ? (
        // Movable, so it never covers the card in use (MASTER_PROMPT_V2 §9.6). A drag does not open the link.
        <motion.div
          drag
          dragMomentum={false}
          dragConstraints={{ left: -260, right: 0, top: -520, bottom: 0 }}
          className="fixed right-4 bottom-24 z-40 touch-none"
        >
          <Link
            href={`/ai?q=${encodeURIComponent(lesson.title)}`}
            aria-label="Ask Finanz AI"
            className="grid size-13 place-items-center rounded-full bg-grass-dark text-surface shadow-soft"
          >
            <Sparkles className="size-6" aria-hidden />
          </Link>
        </motion.div>
      ) : null}
      <main className="flex flex-1 flex-col px-5 pb-6">
        {results ? (
          <Results
            lesson={lesson}
            accuracy={results.accuracy}
            kiwis={results.kiwis}
            onContinue={() => router.push("/home")}
          />
        ) : hearts === 0 && !continueWithoutHearts && lesson.pathId !== "shield-path" && card?.type === "quiz" && !answeredQuizIds.has(card.id) ? (
          <OutOfHearts
            heartsRefillAt={heartsRefillAt}
            practiceAvailable={Object.values(progress).some((p) => p.completed)}
            onPractice={() => router.push(`/review?from=${lesson.id}`)}
            onContinue={() => setContinueWithoutHearts(true)}
            onBack={() => router.push("/home")}
          />
        ) : (
          <CardTransition cardKey={index}>
          <CardView
            card={card}
            lessonId={lesson.id}
            pollChoice={card?.type === "poll" ? polls[card.id] : undefined}
            onPollAnswer={(optionId) => { if (card?.type === "poll") updateDraft((prev) => ({ polls: { ...prev.polls, [card.id]: optionId } })); }}
            displayName={displayName}
            answered={card?.type === "quiz" ? answeredQuizIds.has(card.id) : false}
            chosen={
              card?.type === "quiz"
                ? [...attempts].reverse().find((a) => a.questionId === card.id)?.choiceId
                : undefined
            }
            onQuizAnswer={(choice) => card?.type === "quiz" && answerQuiz(card.id, choice)}
            onContinue={next}
            isLast={index === total - 1}
          />
          </CardTransition>
        )}
      </main>

      {confirmLeave ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-title"
          className="bg-forest-900/70 fixed inset-0 z-60 grid place-items-center p-6"
        >
          <div className="rounded-card w-full max-w-sm bg-white p-6">
            <h2 id="leave-title" className="text-2xl font-bold uppercase">
              Leave the lesson?
            </h2>
            <p className="text-ink-500 mt-2 text-sm">{story ? "Your place in this story will be lost." : "Your place is saved on this device. You can carry on later."}</p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmLeave(false)}
                className="rounded-pill border-forest-700 h-12 flex-1 border-2 font-semibold"
              >
                Stay
              </button>
              <Link
                href="/home"
                className="rounded-pill flex h-12 flex-1 items-center justify-center bg-lime-500 font-semibold"
              >
                Leave
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function isCorrect(lesson: Lesson, questionId: string, choiceId: string): boolean {
  const quiz = lesson.cards.find((c) => c.type === "quiz" && c.id === questionId);
  return quiz?.type === "quiz" && quiz.options.some((o) => o.id === choiceId && o.correct);
}

function CardView({
  card,
  lessonId,
  pollChoice,
  onPollAnswer,
  displayName,
  answered,
  chosen,
  onQuizAnswer,
  onContinue,
  isLast,
}: {
  card: LessonCard | undefined;
  lessonId: string;
  pollChoice?: string;
  onPollAnswer: (optionId: string) => void;
  displayName: string;
  answered: boolean;
  chosen?: string;
  onQuizAnswer: (choiceId: string) => void;
  onContinue: () => void;
  isLast: boolean;
}) {
  if (!card) return null;
  const greet = (text: string) => text.replace("{name}", displayName);

  switch (card.type) {
    case "intro":
      return (
        <Stage
          title={greet(card.title)}
          action={
            <FzButton className="w-full" onClick={onContinue} >
              Continue
            </FzButton>
          }
        >
          <div className="rounded-card bg-lime-50 p-5 text-lg leading-7">{card.body}</div>
          {card.callout ? <Callout>{card.callout}</Callout> : null}
          {card.icon ? <Emoji name={card.icon} size={96} className="mx-auto mt-6" /> : <Target size={96} className="mx-auto mt-6" />}
        </Stage>
      );
    case "concept":
      return (
        <Stage
          title={card.title}
          action={
            <FzButton className="w-full" onClick={onContinue}>
              {isLast ? "Finish" : "Continue"}
            </FzButton>
          }
        >
          {card.icon ? <Emoji name={card.icon} size={64} /> : null}
          <p className="text-lg leading-7">{card.body}</p>
          <ListenButton text={`${card.title}. ${card.body}`} />
          {card.sourceId ? <Source id={card.sourceId} /> : null}
        </Stage>
      );
    case "slider":
      return (
        <Stage
          title={card.title}
          action={
            <FzButton className="w-full" onClick={onContinue}>
              Continue
            </FzButton>
          }
        >
          <p className="text-ink-500">{card.body}</p>
          {card.kind === "sip" && <SipSlider footnote={card.footnote} />}
          {card.kind === "expense" && <ExpenseCard footnote={card.footnote} />}
          {card.kind === "payoff" && <PayoffCard footnote={card.footnote} />}
          {card.kind === "ctc" && <CtcCard footnote={card.footnote} />}
          {card.kind === "emergency" && <EmergencyCard footnote={card.footnote} />}
        </Stage>
      );
    case "splitter":
      return (
        <Stage
          title={card.title}
          action={
            <FzButton className="w-full" onClick={onContinue}>
              Continue
            </FzButton>
          }
        >
          <p className="text-ink-500">{card.body}</p>
          <SplitterCard footnote={card.footnote} />
        </Stage>
      );
    case "quiz":
      return (
        <Stage
          // The pill above the question carries the quiz label, so the card has no separate title (Finanz quiz, §9.7).
          title=""
          action={
            answered ? (
              <FzButton className="w-full" onClick={onContinue}>
                {isLast ? "Finish" : "Continue"}
              </FzButton>
            ) : null
          }
        >
          <div className="flex flex-col items-center gap-4 text-center">
            <QuizPill />
            <Emoji name="open-book" size={96} />
            <h2 className="text-[19px] leading-6.75 font-semibold text-ink-3">{card.question}</h2>
          </div>
          <ul className="mt-4 space-y-3">
            {card.options.map((o) => {
              const picked = chosen === o.id;
              const reveal = answered && o.correct;
              const wrong = answered && picked && !o.correct;
              return (
                <li key={o.id}>
                  <button
                    type="button"
                    disabled={Boolean(chosen && isCorrectInCard(card, chosen))}
                    onClick={() => onQuizAnswer(o.id)}
                    className={cn(
                      "flex min-h-14 w-full items-center justify-center rounded-[16px] px-4.5 py-3.5 text-center text-[16px] font-semibold text-ink transition-colors disabled:cursor-default",
                      reveal && "border-2 border-good bg-lime-tint",
                      wrong && "border-2 border-bad bg-bad-tint",
                      !answered && picked && "border-2 border-forest bg-selected",
                      !answered && !picked && "border-[1.5px] border-line-strong bg-surface",
                      answered && !reveal && !wrong && "border-[1.5px] border-line-strong bg-surface text-ink-3",
                    )}
                  >
                    {o.label}
                  </button>
                  {answered && picked ? (
                    <p className={cn("mt-2 px-1 text-sm", o.correct ? "text-forest" : "text-bad")}>{o.feedback}</p>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {answered && chosen && !isCorrectInCard(card, chosen) ? (
            <p className="mt-3 text-sm text-forest">The right answer is highlighted above. You can try again.</p>
          ) : null}
        </Stage>
      );
    case "poll":
      return (
        <Stage
          title={card.title}
          action={
            <FzButton className="w-full" onClick={onContinue} disabled={!pollChoice}>
              Continue
            </FzButton>
          }
        >
          <p className="text-lg font-semibold">{card.question}</p>
          <ul className="mt-4 space-y-2">
            {card.options.map((o) => (
              <li key={o.id}>
                <button type="button" aria-pressed={pollChoice === o.id} onClick={() => onPollAnswer(o.id)} className="rounded-card border-forest-700/15 flex w-full items-center justify-between border p-3 text-left">
                  <span>{o.label}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="text-ink-500 mt-3 text-xs">What others picked. Demo data.</p>
        </Stage>
      );
    case "mythfact":
      return <MythFact card={card} onContinue={onContinue} />;
    case "checklist":
      return <ChecklistItems card={card} lessonId={lessonId} onContinue={onContinue} />;
    case "emojiList":
    case "stat":
    case "chart":
    case "complete":
      return <V2CardView card={card} isLast={isLast} onContinue={onContinue} />;
    case "summary":
      return (
        <Stage
          title={card.title}
          action={
            <FzButton className="w-full" onClick={onContinue}>
              Finish
            </FzButton>
          }
        >
          <ol className="space-y-3">
            {card.takeaways.map((t, i) => (
              <li key={t} className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-lime-500 font-semibold">
                  {i + 1}
                </span>
                <span className="text-lg">{t}</span>
              </li>
            ))}
          </ol>
          <p className="text-ink-500 mt-6 text-sm">Next up: {card.nextUp}</p>
        </Stage>
      );
  }
}

function isCorrectInCard(card: Extract<LessonCard, { type: "quiz" }>, choiceId: string): boolean {
  return card.options.some((o) => o.id === choiceId && o.correct);
}

function Stage({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action: React.ReactNode;
}) {
  return (
    <section className="flex flex-1 flex-col gap-4 pt-4">
      {title ? <h1 className="text-[28px] font-bold leading-8.5 tracking-[-0.01em] text-ink">{title}</h1> : null}
      <div className="flex-1 space-y-3">{children}</div>
      <div className="pt-2">{action}</div>
    </section>
  );
}

function Source({ id }: { id: string }) {
  const fact = getFact(id);
  if (!fact) return null;
  return <p className="text-ink-500 text-xs">Source: {fact.source}</p>;
}

function MythFact({
  card,
  onContinue,
}: {
  card: Extract<LessonCard, { type: "mythfact" }>;
  onContinue: () => void;
}) {
  const [flipped, setFlipped] = useState(false);
  return (
    <Stage
      title={card.title}
      action={
        <FzButton className="w-full" onClick={flipped ? onContinue : () => setFlipped(true)}>
          {flipped ? "Continue" : "Reveal the fact"}
        </FzButton>
      }
    >
      <div className="rounded-card shadow-card bg-white p-5">
        <SectionTag>{flipped ? "Fact" : "Myth"}</SectionTag>
        <p className="mt-3 text-lg">{flipped ? card.fact : card.myth}</p>
      </div>
      {flipped && card.sourceId ? <Source id={card.sourceId} /> : null}
    </Stage>
  );
}

function ChecklistItems({ card, lessonId, onContinue }: { card: Extract<LessonCard, { type: "checklist" }>; lessonId: string; onContinue: () => void }) {
  const key = `${lessonId}:${card.id}:v1`;
  const choices = useAppStore((s) => s.checklists[key]);
  const setItem = useAppStore((s) => s.setChecklistItem);
  const reviewed = card.items.filter((item) => choices?.[item.id] === "reviewed").length;
  const considered = card.items.filter((item) => choices?.[item.id]).length;
  return (
    <Stage title={card.title} action={<FzButton className="w-full" onClick={onContinue} disabled={considered < card.items.length}>Continue</FzButton>}>
      <p className="text-ink-500 mb-3 text-sm">{reviewed} of {card.items.length} reviewed. You may skip any item or mark it not applicable. This is not a suitability check.</p>
      <ul className="space-y-3">
        {card.items.map((item) => <li key={item.id}>
          <label className="block rounded-card border-forest-700/15 border p-3 text-sm font-semibold">
            {item.label}
            <select aria-label={item.label} className="mt-2 block w-full rounded-lg border p-2 font-normal" value={choices?.[item.id] ?? ""} onChange={(event) => setItem(key, item.id, event.target.value as "reviewed" | "skipped" | "not_applicable")}>
              <option value="" disabled>Choose an option</option>
              <option value="reviewed">Reviewed</option><option value="skipped">Skip for now</option><option value="not_applicable">Not applicable</option>
            </select>
          </label>
        </li>)}
      </ul>
    </Stage>
  );
}

// Interactive calculator (§9.3). Illustrative only.
function SipSlider({ footnote }: { footnote: string }) {
  const [monthly, setMonthly] = useState(2000);
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState<number>(0.08);
  const result = sipFutureValue({ monthly, years, annualRate: rate });
  const max = Math.max(result.value, result.invested, 1);

  return (
    <div className="rounded-card space-y-4 border border-white/10 bg-forest-700 p-5 text-white">
      <label className="block text-sm">
        <span className="flex justify-between">
          <span>Each month</span>
          <span className="font-semibold tabular-nums">{formatINR(monthly)}</span>
        </span>
        <input
          type="range"
          min={250}
          max={20000}
          step={250}
          value={monthly}
          onChange={(e) => setMonthly(Number(e.target.value))}
          aria-label="Monthly amount"
          className="mt-2 w-full accent-lime-500"
        />
      </label>
      <label className="block text-sm">
        <span className="flex justify-between">
          <span>Years</span>
          <span className="font-semibold tabular-nums">{years}</span>
        </span>
        <input
          type="range"
          min={1}
          max={20}
          step={1}
          value={years}
          onChange={(e) => setYears(Number(e.target.value))}
          aria-label="Years"
          className="mt-2 w-full accent-lime-500"
        />
      </label>
      <div role="group" aria-label="Assumed yearly growth" className="flex gap-2">
        {SIP_RATE_CHIPS.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={rate === r}
            onClick={() => setRate(r)}
            className={cn(
              "rounded-pill h-10 flex-1 text-sm font-semibold",
              rate === r ? "text-forest-700 bg-lime-500" : "border border-white/30",
            )}
          >
            {Math.round(r * 100)}% / yr
          </button>
        ))}
      </div>
      <div className="space-y-2 pt-2">
        <Bar label="You put in" value={result.invested} max={max} tone="bg-white/40" />
        <Bar label="Illustrative value" value={result.value} max={max} tone="bg-lime-500" />
        <p className="pt-1 text-lg font-semibold">
          Illustrative value <NumberTicker value={result.value} className="text-lime-300" />
          <span className="block text-sm font-normal text-white/75">{inrWords(result.value)}</span>
        </p>
      </div>
      <p className="text-xs text-white/70">{footnote}</p>
    </div>
  );
}

function Bar({
  label,
  value,
  max,
  tone,
}: {
  label: string;
  value: number;
  max: number;
  tone: string;
}) {
  return (
    <div>
      <div className="flex justify-between text-xs text-white/80">
        <span>{label}</span>
        <span className="tabular-nums">{formatINR(value)}</span>
      </div>
      <div className="rounded-pill mt-1 h-3 overflow-hidden bg-white/10">
        <motion.div
          className={cn("rounded-pill h-full", tone)}
          initial={false}
          animate={{ width: `${(value / max) * 100}%` }}
          transition={{ type: "spring", stiffness: 240, damping: 30 }}
        />
      </div>
    </div>
  );
}

function OutOfHearts({
  heartsRefillAt,
  practiceAvailable,
  onPractice,
  onContinue,
  onBack,
}: {
  heartsRefillAt: number | null;
  practiceAvailable: boolean;
  onPractice: () => void;
  onContinue: () => void;
  onBack: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const remaining = heartsRefillAt ? Math.max(0, heartsRefillAt - now) : HEART_REFILL_MS;
  const mm = String(Math.floor(remaining / 60000)).padStart(2, "0");
  const ss = String(Math.floor((remaining % 60000) / 1000)).padStart(2, "0");
  return (
    <FullScreenMoment
      headline="Out of hearts"
      illustration={<Emoji name="broken-heart" size={96} />}
      body={
        <div className="flex flex-col gap-3">
          <p>
            {remaining > 0
              ? `Hearts come back by themselves. The next one returns in ${mm}:${ss}.`
              : "Hearts come back by themselves. Your next heart is being added now."}{" "}
            You can keep learning while they refill.
          </p>
          <p className="text-[14px] text-surface/70">
            Or practise three questions from lessons you have finished. Each right answer gives one heart back.
          </p>
        </div>
      }
      action={
        <div className="flex flex-col gap-3">
          {practiceAvailable ? (
            <FzButton className="w-full" onClick={onPractice}>
              Practice to refill
            </FzButton>
          ) : null}
          <FzButton variant="secondary" className="w-full" onClick={onContinue}>
            Continue learning
          </FzButton>
          <FzButton variant="ghost-on-dark" onClick={onBack}>
            Back to Home
          </FzButton>
        </div>
      }
    />
  );
}

function Results({
  lesson,
  accuracy,
  kiwis,
  onContinue,
}: {
  lesson: Lesson;
  accuracy: number | null;
  kiwis: number;
  onContinue: () => void;
}) {
  useEffect(() => {
    playSound("fanfare");
  }, []);

  const [shareState, setShareState] = useState<"idle" | "busy" | "error">("idle");
  async function shareResult() {
    setShareState("busy");
    try {
      await shareImage("results", lesson.id, { accuracy: accuracy ?? undefined, kiwis }, `Finanz: ${lesson.title}`);
      setShareState("idle");
    } catch {
      setShareState("error");
    }
  }
  // Hinglish celebration on results only (D10), chosen by the score.
  const celebrating = accuracy === null || accuracy >= 80;
  const cheer = celebrating ? "Shabaash!" : accuracy >= 50 ? "Ek dum sahi direction!" : "Practice makes paisa. Try Review!";
  return (
    <FullScreenMoment
      headline="Your results"
      illustration={
        <>
          <ConfettiBurst />
          <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}>
            <Emoji name="direct-hit" size={120} />
          </motion.div>
        </>
      }
      body={
        <div className="flex flex-col items-center gap-4">
          <LessonTitle title={lesson.title} className="text-surface/75" />
          <div className="flex flex-wrap justify-center gap-3">
            {accuracy !== null ? (
              <StatPill dark icon={<Emoji name="direct-hit" size={22} />} value={`${accuracy}%`} label="correct answers" />
            ) : (
              <StatPill dark icon={<Emoji name="check-mark-button" size={22} />} value="Done" label="lesson finished" />
            )}
            <StatPill dark icon={<Emoji name="kiwi" size={22} />} value={`+${kiwis}`} label="kiwis earned" />
          </div>
          <p className="flex items-center gap-2 font-semibold text-lime">{cheer}{celebrating ? <Emoji name="party-popper" size={22} /> : null}</p>
        </div>
      }
      action={
        <div className="flex flex-col gap-3">
          <FzButton className="w-full" onClick={onContinue}>
            Continue
          </FzButton>
          <FzButton variant="ghost-on-dark" onClick={() => void shareResult()}>
            {shareState === "busy" ? "Making the image…" : shareState === "error" ? "Could not share. Try again." : "Share your result"}
          </FzButton>
        </div>
      }
    />
  );
}
