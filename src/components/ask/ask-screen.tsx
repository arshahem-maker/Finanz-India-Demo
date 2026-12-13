"use client";

import Link from "next/link";
import { useState } from "react";

import { answerQuestion, DISCLAIMER, SUGGESTIONS, type Snippet } from "@/lib/ask";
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

/** Finanz AI chat. Retrieval only for now; the optional Gemini layer arrives later. */
export function AskScreen({ initialQuestion = "" }: { initialQuestion?: string }) {
  const [turns, setTurns] = useState<Turn[]>([GREETING]);
  const [draft, setDraft] = useState(initialQuestion);
  const hydrated = useHydrated();

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q) return;
    setDraft("");
    setTurns((prev) => [...prev, { role: "user", text: q }]);
    const result = await answerFor(q);
    setTurns((prev) => [...prev, { role: "assistant", text: result.answer, sources: result.sources }]);
  };

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col bg-forest-900 px-4 pb-6 pt-4 text-white">
      <header>
        <h1 className="font-display text-3xl uppercase text-lime-500">Finanz AI</h1>
        <p className="mt-1 text-sm text-white/70">{DISCLAIMER}</p>
      </header>

      <div className="mt-4 flex flex-wrap gap-2" aria-label="Suggested questions">
        {SUGGESTIONS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => ask(chip)}
            disabled={!hydrated}
            className="rounded-full border border-lime-500/60 px-3 py-1 text-sm text-lime-100 hover:bg-lime-500/10"
          >
            {chip}
          </button>
        ))}
      </div>

      <ol className="mt-5 flex-1 space-y-3" aria-live="polite">
        {turns.map((turn, i) => (
          <li key={i} className={turn.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={
                turn.role === "user"
                  ? "max-w-[85%] rounded-2xl rounded-br-sm bg-[#1E4A12] px-4 py-2 text-sm"
                  : "max-w-[90%] rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-sm text-forest-900"
              }
            >
              <p>{turn.text}</p>
              {turn.sources && turn.sources.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {turn.sources.map((s) => (
                    <li key={s.id}>
                      <Link href={s.href} className="font-semibold text-lime-700 underline">
                        Read: {s.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>

      <form
        className="mt-4 flex gap-2"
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
          placeholder="Ask about money"
          disabled={!hydrated}
          className="flex-1 rounded-full bg-white px-4 py-2 text-base text-forest-900"
        />
        {/* Until hydration, typed text would not reach React state and Send would see an empty question. */}
        <button type="submit" disabled={!hydrated} className="rounded-full bg-lime-500 px-5 py-2 font-semibold text-forest-900 disabled:opacity-60">
          Send
        </button>
      </form>
    </div>
  );
}
