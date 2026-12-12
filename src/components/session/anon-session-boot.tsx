"use client";

import { useEffect } from "react";

import { ensureAnonymousSession } from "@/lib/supabase/anonymous";

/** Starts an anonymous session in the browser on first load. There is no login wall. */
export function AnonSessionBoot() {
  useEffect(() => {
    ensureAnonymousSession().catch((error: unknown) => {
      console.error("Anonymous sign-in failed", error);
    });
  }, []);

  return null;
}
