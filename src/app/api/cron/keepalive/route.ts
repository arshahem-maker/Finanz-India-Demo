import { connection, NextResponse } from "next/server";

import { isValidBearer } from "@/lib/cron-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { supabaseConfigured } from "@/lib/supabase/config";

/**
 * Daily Vercel Cron. It keeps the free Supabase project active with a real query, then removes
 * abandoned anonymous sign-ups after 90 days when no onboarding or recorded activity exists. Vercel sends `Authorization: Bearer $CRON_SECRET`.
 */
export async function GET(request: Request) {
  await connection(); // render per request, never from a static cache
  if (!isValidBearer(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return NextResponse.json(
      { error: { code: "unauthorized", message: "Not allowed." } },
      { status: 401 },
    );
  }

  if (!supabaseConfigured()) {
    return NextResponse.json({ ok: true, db: "skipped", cleaned: 0 });
  }

  const admin = createSupabaseAdminClient();

  const ping = await admin.from("partners").select("id", { count: "exact", head: true });
  if (ping.error) {
    console.error("keepalive: database ping failed", ping.error.message);
    return NextResponse.json(
      { error: { code: "db_unreachable", message: "Database ping failed." } },
      { status: 503 },
    );
  }

  const cleanup = await admin.rpc("cleanup_stale_anonymous_users");
  if (cleanup.error) {
    console.error("keepalive: cleanup failed", cleanup.error.message);
    return NextResponse.json(
      { error: { code: "cleanup_failed", message: "Cleanup failed." } },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, db: "up", cleaned: cleanup.data ?? 0 });
}
