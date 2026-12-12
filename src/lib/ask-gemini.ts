// Optional generation layer for Finanz AI (MASTER_PROMPT §8.10). Retrieval always comes first, and this
// layer only replaces the retrieval answer when it returns text that passes the compliance check.
import { complianceViolations } from "@/lib/compliance";
import type { Snippet } from "@/lib/ask";

export const SYSTEM_INSTRUCTION =
  "You are Finanz AI for India. You explain personal-finance concepts simply for 21–27 year olds in India. " +
  "Use only the provided snippets and general definitions. Never recommend specific securities, funds, schemes, " +
  "stocks, brokers or credit cards. Never predict returns or prices. Never give tax-filing or legal advice — " +
  "suggest a SEBI-registered investment adviser or a CA instead. Use ₹ and Indian formatting. Max 120 words. " +
  "End with one follow-up question.";

export interface GeminiOptions {
  apiKey: string;
  model: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export function buildPrompt(question: string, snippets: Snippet[]): string {
  const context = snippets.map((s, i) => `[${i + 1}] ${s.title}: ${s.text}`).join("\n");
  return `Snippets:\n${context}\n\nQuestion: ${question}`;
}

/**
 * Asks Gemini for an answer grounded in the snippets. Returns null on any problem (no key, timeout,
 * HTTP error, empty or non-compliant text) so the caller can fall back to retrieval. Never throws.
 */
export async function generateAnswer(
  question: string,
  snippets: Snippet[],
  { apiKey, model, fetchImpl = fetch, timeoutMs = 8000 }: GeminiOptions,
): Promise<string | null> {
  if (!apiKey || !model || snippets.length === 0) return null;
  try {
    const res = await fetchImpl(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: [{ role: "user", parts: [{ text: buildPrompt(question, snippets) }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 350 },
        }),
        signal: AbortSignal.timeout(timeoutMs),
      },
    );
    if (!res.ok) return null;
    const body = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const text = body.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
    if (!text) return null;
    return complianceViolations(text).length === 0 ? text : null;
  } catch {
    return null;
  }
}
