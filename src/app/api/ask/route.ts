import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import "server-only";
import { answerQuestion, DISCLAIMER, SUGGESTIONS } from "@/lib/ask";
import { generateAnswer } from "@/lib/ask-gemini";
import { istDayKey } from "@/lib/ist";
import { adminClient, sessionUserId } from "@/lib/server/session";

const bodySchema = z.object({ question: z.string().trim().min(2).max(300) });
/** Retrieval is the default. Generation is opt-in and accepts only pre-reviewed, fixed questions. */
export async function POST(request: NextRequest) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: { code: "invalid_request", message: "Ask a question of 2 to 300 characters" } }, { status: 400 });
  const question = parsed.data.question;
  const retrieval = answerQuestion(question);
  // Reviewed answers (ADR-041) are final. Generation, if ever enabled, applies only where no reviewed answer exists.
  if (retrieval.mode === "reviewed" || process.env.FINANZ_AI_GENERATION_ENABLED !== "true" || !SUGGESTIONS.some((suggestion) => suggestion === question) || !retrieval.sources.length) return NextResponse.json(retrieval);
  const apiKey = process.env.GEMINI_API_KEY ?? "", model = process.env.GEMINI_MODEL ?? "";
  if (!apiKey || !model) return NextResponse.json(retrieval);
  try {
    const userId = await sessionUserId();
    if (!userId) return NextResponse.json(retrieval);
    const { data: allowed, error } = await adminClient().rpc("consume_ai_allowance", { p_user: userId, p_day: istDayKey(), p_limit: 20 });
    if (error || allowed !== true) return NextResponse.json(retrieval);
    const text = await generateAnswer(question, retrieval.sources, { apiKey, model });
    if (!text) return NextResponse.json(retrieval);
    return NextResponse.json({ answer: `${text} ${DISCLAIMER}`, sources: retrieval.sources, mode: "ai" });
  } catch {
    return NextResponse.json(retrieval);
  }
}
