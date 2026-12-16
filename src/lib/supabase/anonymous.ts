import type { User } from "@supabase/supabase-js";

// The browser client is loaded on first use, so it is not part of the first page load (MASTER_PROMPT_V2 §12.2).
async function browserClient() {
  const { createSupabaseBrowserClient } = await import("./browser");
  return createSupabaseBrowserClient();
}

let inflight: Promise<User | null> | null = null;

// Two attempts in total (MASTER_PROMPT §5.2.3): the first, then one retry after a short wait.
const SIGN_IN_RETRY_DELAYS_MS = [1500] as const;

/**
 * Returns the visitor's anonymous user, signing in anonymously when there is no session yet.
 * Single-flight: React strict mode runs effects twice, and two parallel calls must not create
 * two anonymous users.
 */
export function ensureAnonymousSession(): Promise<User | null> {
  inflight ??= (async () => {
    const supabase = await browserClient();
    const { data: existing } = await supabase.auth.getSession();
    if (existing.session) return existing.session.user;

    // Supabase rate-limits anonymous sign-ups per IP (429). Back off and retry a few times
    // before giving up, so a shared network does not fail the journey on the first try.
    for (let attempt = 0; ; attempt++) {
      const { data, error } = await supabase.auth.signInAnonymously();
      if (!error) return data.user;
      const rateLimited = error.status === 429;
      if (!rateLimited || attempt >= SIGN_IN_RETRY_DELAYS_MS.length) throw error;
      await new Promise((resolve) => setTimeout(resolve, SIGN_IN_RETRY_DELAYS_MS[attempt]));
    }
  })().catch((error: unknown) => {
    inflight = null;
    throw error;
  });
  return inflight;
}

/**
 * Drops the stored session and the cached promise, so the next call signs in afresh.
 * Used when the server rejects the session (for example, the anonymous user was removed).
 */
export async function resetAnonymousSession(): Promise<void> {
  inflight = null;
  const { error } = await (await browserClient()).auth.signOut({ scope: "local" });
  if (error) throw error;
}
