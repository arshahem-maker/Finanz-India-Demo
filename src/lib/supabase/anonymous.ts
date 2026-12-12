import type { User } from "@supabase/supabase-js";

import { createSupabaseBrowserClient } from "./browser";

let inflight: Promise<User | null> | null = null;

/**
 * Returns the visitor's anonymous user, signing in anonymously when there is no session yet.
 * Single-flight: React strict mode runs effects twice, and two parallel calls must not create
 * two anonymous users.
 */
export function ensureAnonymousSession(): Promise<User | null> {
  inflight ??= (async () => {
    const supabase = createSupabaseBrowserClient();
    const { data: existing } = await supabase.auth.getSession();
    if (existing.session) return existing.session.user;

    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
    return data.user;
  })();
  return inflight;
}

/**
 * Drops the stored session and the cached promise, so the next call signs in afresh.
 * Used when the server rejects the session (for example, the anonymous user was removed).
 */
export async function resetAnonymousSession(): Promise<void> {
  inflight = null;
  await createSupabaseBrowserClient().auth.signOut({ scope: "local" });
}
