import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { adminClient } from "@/lib/server/session";

// Only the explicitly allowlisted, suppression-protected learning counts leave the server.
const safeOverview = z.object({
  window_days: z.literal(30), classification: z.literal("unclassified_demo"),
  learners_active: z.number().int().nonnegative().nullable(),
  meaningful_actions: z.number().int().nonnegative().nullable(),
  repeat_learners: z.number().int().nonnegative().nullable(),
  sources: z.object({ direct: z.number().int().nonnegative(), campus: z.number().int().nonnegative(), community: z.number().int().nonnegative(), unknown: z.number().int().nonnegative() }).strict().nullable(),
  retention: z.object({ d1: z.object({ eligible: z.number().int().positive(), returned: z.number().int().nonnegative() }).strict().nullable(), d7: z.object({ eligible: z.number().int().positive(), returned: z.number().int().nonnegative() }).strict().nullable(), d30: z.object({ eligible: z.number().int().positive(), returned: z.number().int().nonnegative() }).strict().nullable() }).strict(),
}).strict();
export async function GET() {
  await connection();
  try {
    const { data, error } = await adminClient().rpc("engine_safe_learning");
    const result = safeOverview.safeParse(data);
    if (!error && result.success) return NextResponse.json(result.data, { headers: { "cache-control": "no-store" } });
  } catch { /* No internal details or partial data in a public response. */ }
  return NextResponse.json({ error: { code: "unavailable", message: "Observed demo data is unavailable." } }, { status: 503, headers: { "cache-control": "no-store" } });
}
