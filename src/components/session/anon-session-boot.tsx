"use client";

import { useEffect } from "react";
import { showToast } from "@/lib/toast";

import { isLocalMode } from "@/lib/lead-client";
import { useAppStore } from "@/lib/store/app-store";
import { ensureAnonymousSession } from "@/lib/supabase/anonymous";
import { flushLessonSync } from "@/lib/store/lesson-sync";
import { flushSync } from "@/lib/store/sync";

/**
 * Starts an anonymous session in the browser on first load. There is no login wall.
 * If sign-in still fails after its retries, the app switches to local demo mode and says so
 * (MASTER_PROMPT §5.2.3): the journey keeps working on this device, with a visible notice.
 */
export function AnonSessionBoot() {
  useEffect(() => {
    // Local demo mode has no cloud session to start. Skipping it avoids needless sign-ups, and the
    // store is left untouched, so nothing overwrites the device copy.
    if (window.location.pathname === "/preview" || isLocalMode()) return;
    ensureAnonymousSession()
      .then((user) => {
        // Work queued before the session existed is still waiting. Send it now that its owner is known,
        // instead of waiting for the next screen to mount.
        if (user) {
          void flushSync();
          void flushLessonSync();
        }
      })
      .catch((error: unknown) => {
        console.error("Anonymous sign-in failed; switching to local demo mode", error);
        // Only switch when cloud is still active. A write here saves the whole store, so it must not
        // happen needlessly.
        if (useAppStore.getState().mode !== "local") {
          useAppStore.getState().setMode("local");
          showToast("Offline demo mode: progress is saved on this device.");
        }
      });
  }, []);

  return null;
}
