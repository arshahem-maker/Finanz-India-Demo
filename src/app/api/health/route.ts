import { connection, NextResponse } from "next/server";

import { supabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/** Liveness plus a database ping. Returns 503 when the database cannot be reached. */
export async function GET() {
  await connection(); // render per request, never from a static cache
  const time = new Date().toISOString();

  if (!supabaseConfigured()) {
    return NextResponse.json({ ok: false, db: "down", time, mode: "local" }, { status: 503 });
  }

  try {
    const { error } = await createSupabaseAdminClient()
      .from("partners")
      .select("id", { count: "exact", head: true });
    if (error) throw error;
    return NextResponse.json({ ok: true, db: "up", time, mode: "cloud" });
  } catch (error) {
    console.error("health: database check failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ ok: false, db: "down", time, mode: "local" }, { status: 503 });
  }
}
