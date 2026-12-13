import { connection, NextResponse } from "next/server";
import { adminClient } from "@/lib/server/session";
import { safeOverview } from "@/lib/engine-public";

export async function GET() {
  await connection();
  try {
    const { data, error } = await adminClient().rpc("engine_safe_learning");
    const result = safeOverview.safeParse(data);
    if (!error && result.success) return NextResponse.json(result.data, { headers: { "cache-control": "no-store" } });
  } catch { /* No internal details or partial data in a public response. */ }
  return NextResponse.json({ error: { code: "unavailable", message: "Observed demo data is unavailable." } }, { status: 503, headers: { "cache-control": "no-store" } });
}
