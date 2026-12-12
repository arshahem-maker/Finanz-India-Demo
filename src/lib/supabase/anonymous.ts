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
