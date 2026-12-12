import { connection, NextResponse } from "next/server";
import "server-only";

import { adminClient } from "@/lib/server/session";
import type { DailyPoint } from "@/lib/engine-daily";

/** GET /api/engine/daily: leads and activations per IST day from engine_daily(14). Counts only, no ids. */
export async function GET() {
  await connection(); // render per request: live numbers must not be built at deploy time
  try {
    const { data, error } = await adminClient().rpc("engine_daily", { p_days: 14 });
    if (error || !Array.isArray(data)) {
      console.error("engine_daily failed:", error?.message);
      return NextResponse.json(
        { error: { code: "unavailable", message: "Daily data is unavailable right now" } },
        { status: 503 },
      );
    }
    const points = data as unknown as DailyPoint[];
    return NextResponse.json(points, {
      headers: { "cache-control": "s-maxage=60, stale-while-revalidate=60" },
    });
  } catch (err) {
    console.error("engine_daily error:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: { code: "unavailable", message: "Daily data is unavailable right now" } },
      { status: 503 },
    );
  }
}
