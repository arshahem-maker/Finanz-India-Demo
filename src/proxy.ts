import { NextResponse, type NextRequest } from "next/server";

import { supabaseConfigured } from "@/lib/supabase/config";
import { refreshSupabaseSession } from "@/lib/supabase/session";

/** Next 16 proxy (formerly middleware). Refreshes the anonymous Supabase session on each request. */
export async function proxy(request: NextRequest) {
  if (!supabaseConfigured()) return NextResponse.next();
  return refreshSupabaseSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|webmanifest)$).*)",
  ],
};
