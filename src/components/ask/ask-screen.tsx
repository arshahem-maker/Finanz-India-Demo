"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUp, Sparkles } from "lucide-react";

import { DisclosureLine } from "@/components/fz";

import { answerQuestion, SUGGESTIONS, type Snippet } from "@/lib/ask";
import { isLocalMode } from "@/lib/lead-client";
import { useHydrated } from "@/lib/store/use-hydrated";

interface Turn {
  role: "user" | "assistant";
  text: string;
  sources?: Snippet[];
}

const GREETING: Turn = {
  role: "assistant",
  text: "Hi, I'm Finanz AI. Ask me about SIPs, salary, credit or scams. I answer from your lessons.",
};

/** Cloud asks the server (which may use the optional model). Local mode, or any failure, uses retrieval. */
async function answerFor(q: string): Promise<{ answer: string; sources: Snippet[] }> {
  const local = answerQuestion(q);
  if (isLocalMode()) return local;
  try {
    const res = await fetch("/api/ask", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question: q }),
    });
    if (!res.ok) return local;
    const body = (await res.json()) as { answer: string; sources: Snippet[] };
    return { answer: body.answer, sources: body.sources };
  } catch {
    return local;
  }
}

/** Finanz AI (MASTER_PROMPT_V2 §9.10): a light screen with a breathing orb and a white chat sheet. Retrieval first. */
export function AskScreen({ initialQuestion = "" }: { initialQuestion?: string }) {
  const [turns, setTurns] = useState<Turn[]>([GREETING]);
  const [draft, setDraft] = useState(initialQuestion);
  const hydrated = useHydrated();
  const reduced = useReducedMotion();

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q) return;
    setDraft("");
    setTurns((prev) => [...prev, { role: "user", text: q }]);
    const result = await answerFor(q);
    setTurns((prev) => [...prev, { role: "assistant", text: result.answer, sources: result.sources }]);
  };

  return (
    <div className="flex min-h-[calc(100dvh-9rem)] flex-col bg-[linear-gradient(180deg,var(--color-ai-top)_0%,#ffffff_45%)] text-ink">
      <div className="flex justify-center pt-6">
        <motion.div
          aria-hidden
          className="relative grid size-[132px] place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff_0%,#e9f4e0_55%,#bfd9ae_100%)] shadow-[0_0_60px_rgba(136,230,73,0.35)]"
          animate={reduced ? undefined : { scale: [1, 1.04, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <Sparkles className="size-12 text-grass-dark" strokeWidth={1.5} />
        </motion.div>
      </div>

      <section className="mt-6 flex flex-1 flex-col rounded-t-sheet bg-surface px-5 pb-4 pt-5 shadow-soft">
        {turns.length === 1 ? (
          <div className="mb-4 flex flex-wrap gap-2" aria-label="Suggested questions">
            {SUGGESTIONS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => ask(chip)}
                disabled={!hydrated}
                className="rounded-pill border-[1.5px] border-line bg-surface px-3.5 py-2 text-left text-[14px] font-medium text-ink disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>
        ) : null}

        <ol className="flex flex-1 flex-col gap-3" aria-live="polite">
          {turns.map((turn, i) =>
            turn.role === "user" ? (
              <li key={i} className="flex justify-end">
                <div className="max-w-[85%] rounded-[20px] rounded-tr-[4px] bg-chat-user px-4 py-2.5 text-[15px] leading-[22px] text-surface">
                  <p>{turn.text}</p>
                </div>
              </li>
            ) : (
              <li key={i} className="flex items-end gap-2">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-grass-dark text-surface" aria-hidden>
                  <Sparkles className="size-5" />
                </span>
                <div className="max-w-[80%] rounded-[20px] rounded-tl-[4px] border border-[#ECEEEA] bg-surface px-4 py-3 text-[15px] leading-[22px] text-ink-2 shadow-bubble">
                  <p>{turn.text}</p>
                  {turn.sources && turn.sources.length > 0 && (
                    <ul className="mt-2 flex flex-col gap-1">
                      {turn.sources.map((src) => (
                        <li key={src.id}>
                          <Link href={src.href} className="inline-flex rounded-pill bg-lime-tint px-3 py-1 text-[13px] font-semibold text-forest underline-offset-2 hover:underline">
                            Read: {src.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ),
          )}
        </ol>

        <form
          className="mt-4 flex items-center gap-2 rounded-pill border-[1.5px] border-line bg-surface py-1.5 pl-4 pr-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            ask(draft);
          }}
        >
          <label htmlFor="ask-input" className="sr-only">
            Ask a question
          </label>
          <input
            id="ask-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={300}
            placeholder="Ask Finanz AI…"
            disabled={!hydrated}
            className="min-w-0 flex-1 bg-transparent py-1.5 text-[16px] text-ink outline-none placeholder:text-ink-4"
          />
          {/* Until hydration, typed text would not reach React state and Send would see an empty question. */}
          <button
            type="submit"
            aria-label="Send"
            disabled={!hydrated}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-grass-dark text-surface disabled:opacity-60"
          >
            <ArrowUp className="size-5" aria-hidden />
          </button>
        </form>
        <div className="mt-3">
          <DisclosureLine />
        </div>
      </section>
    </div>
  );
}
