import { isSampleSurface } from "@/lib/lab/surface";
import { NextResponse, type NextRequest } from "next/server";

import { getOffer } from "@/content/offers";
import { LAB_MARKETS } from "@/lib/lab/scenario";
import { supabaseConfigured } from "@/lib/supabase/config";
import { refreshSupabaseSession } from "@/lib/supabase/session";

/** Next 16 proxy (formerly middleware). Refreshes the anonymous Supabase session on each request. */
export async function proxy(request: NextRequest) {
  // Unknown offers get a real 404 status. Streamed pages can only send 200 once rendering has started.
  const offer = /^\/offer\/([^/]+)\/?$/.exec(request.nextUrl.pathname);
  if (offer && !getOffer(decodeURIComponent(offer[1]))) {
    return NextResponse.rewrite(new URL("/_not-found", request.url), { status: 404 });
  }
  // Lab markets are fixed. Any other market gets a real 404 status, as unknown offers do.
  const lab = /^\/lab\/([^/]+)\/?$/.exec(request.nextUrl.pathname);
  if (lab && !(LAB_MARKETS as readonly string[]).includes(lab[1])) {
    return NextResponse.rewrite(new URL("/_not-found", request.url), { status: 404 });
  }
  if (isSampleSurface(request.nextUrl.pathname) || !supabaseConfigured())
    return NextResponse.next();
  return refreshSupabaseSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|webmanifest)$).*)",
  ],
};
