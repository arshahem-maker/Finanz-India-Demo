// Public configuration. These values are safe in the browser. Server-only keys live in admin.ts.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** True when the app may talk to Supabase. False means local demo mode (MASTER_PROMPT §5.2.3). */
export function supabaseConfigured(): boolean {
  return (
    process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE !== "true" &&
    SUPABASE_URL.length > 0 &&
    SUPABASE_PUBLISHABLE_KEY.length > 0
  );
}
