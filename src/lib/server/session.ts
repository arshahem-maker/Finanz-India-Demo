import "server-only";

import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** The signed-in visitor from the cookie session, or null. Uses the publishable key, never the secret. */
export async function sessionUserId(): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishable) return null;
  const cookieStore = await cookies();
  const session = createServerClient(url, publishable, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
  });
  const {
    data: { user },
  } = await session.auth.getUser();
  return user?.id ?? null;
}

/** Service-role client for server-to-server reads and writes. Never sent to the browser. */
export function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) throw new Error("Supabase admin client is not configured");
  return createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
}
