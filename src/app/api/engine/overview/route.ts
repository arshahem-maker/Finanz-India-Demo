import { connection, NextResponse } from "next/server";
import "server-only";

import { adminClient } from "@/lib/server/session";

/**
 * GET /api/engine/overview: the console's aggregates from engine_overview(30). Aggregate only, no ids or
 * names. Cached for five seconds at the edge. If the database cannot answer, the console is told so.
 */
export async function GET() {
  await connection(); // render per request: live numbers must not be built at deploy time
  try {
    const { data, error } = await adminClient().rpc("engine_overview", { p_days: 30 });
    if (error || !data) {
      console.error("engine_overview failed:", error?.message);
      return NextResponse.json({ error: { code: "unavailable", message: "Live data is unavailable right now" } }, { status: 503 });
    }
    return NextResponse.json(data, { headers: { "cache-control": "s-maxage=5, stale-while-revalidate=5" } });
  } catch (err) {
    console.error("engine_overview error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: { code: "unavailable", message: "Live data is unavailable right now" } }, { status: 503 });
  }
}
