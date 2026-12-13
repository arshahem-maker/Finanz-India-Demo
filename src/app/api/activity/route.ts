import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
const schema = z.object({ operationId: z.uuid(), expectedUserId: z.uuid(), exerciseId: z.literal("payday-rehearsal-v1") }).strict();
/** Receives only a completion marker. Financial input values are deliberately absent. */
export async function POST(request: Request) {
  await connection();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid activity" }, { status: 400 });
  const { data: auth } = await (await createSupabaseServerClient()).auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Session unavailable" }, { status: 401 });
  if (auth.user.id !== parsed.data.expectedUserId) return NextResponse.json({ error: "Session changed" }, { status: 409 });
  const { data, error } = await createSupabaseAdminClient().rpc("record_exercise_atomic", { p_user: auth.user.id, p_operation: parsed.data.operationId, p_exercise: parsed.data.exerciseId });
  if (error || data !== true) return NextResponse.json({ error: "Could not save this activity" }, { status: 503 });
  return NextResponse.json({ ok: true });
}
