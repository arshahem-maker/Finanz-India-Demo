import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import "server-only";

import { answerQuestion, DISCLAIMER, retrieve } from "@/lib/ask";
import { generateAnswer } from "@/lib/ask-gemini";
import { istDayKey } from "@/lib/ist";
import { adminClient, sessionUserId } from "@/lib/server/session";

const DAILY_LIMIT = 20;

const bodySchema = z.object({ question: z.string().trim().min(2).max(300) });

/**
 * POST /api/ask: Finanz AI. Retrieval answers first. Gemini replaces them only when a key is set, the
 * user is under the daily limit, and the reply passes the compliance check. Any other case returns the
 * retrieval answer with no error shown (MASTER_PROMPT §8.10).
 */
export async function POST(request: NextRequest) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "invalid_request", message: "Ask a question of 2 to 300 characters" } }, { status: 400 });
  }
  const question = parsed.data.question;
  const retrieval = answerQuestion(question);

  const apiKey = process.env.GEMINI_API_KEY ?? "";
  const model = process.env.GEMINI_MODEL ?? "";
  const userId = await sessionUserId();
  if (!apiKey || !model || !userId || retrieve(question).length === 0) {
    return NextResponse.json(retrieval);
  }

  // Count the question before calling the model, so a failing model still uses up the allowance.
  const db = adminClient();
  const day = istDayKey();
  const { data: usage, error: usageError } = await db
    .from("ai_usage")
    .select("count")
    .eq("user_id", userId)
    .eq("day", day)
    .maybeSingle();
  if (usageError) {
    console.error("Ask usage read failed:", usageError.message);
    return NextResponse.json(retrieval);
  }
  const used = usage?.count ?? 0;
  if (used >= DAILY_LIMIT) {
    return NextResponse.json(retrieval);
  }
  const { error: writeError } = await db
    .from("ai_usage")
    .upsert({ user_id: userId, day, count: used + 1 }, { onConflict: "user_id,day" });
  if (writeError) {
    console.error("Ask usage write failed:", writeError.message);
    return NextResponse.json(retrieval);
  }

  const text = await generateAnswer(question, retrieve(question), { apiKey, model });
  if (!text) return NextResponse.json(retrieval);
  return NextResponse.json({ answer: `${text} ${DISCLAIMER}`, sources: retrieval.sources, mode: "ai" });
}
