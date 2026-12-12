"use client";

import { ensureAnonymousSession, resetAnonymousSession } from "@/lib/supabase/anonymous";
import { useAppStore, type OnboardingAnswers, type SyncAction } from "./app-store";

const LOCAL_ONLY = process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE === "true";
const MAX_BEFORE_LOCAL = 2; // after two failed attempts the app runs in local demo mode (§5.2.3)

let failures = 0;
let timer: ReturnType<typeof setTimeout> | null = null;
let flushing = false;

/** Queue the first-run onboarding write and push it to the server. The UI never waits for this. */
export function submitOnboarding(answers: OnboardingAnswers): void {
  const action: SyncAction = {
    type: "onboarding",
    id: crypto.randomUUID(),
    answers: { ...answers, isAdult: true, onboardedAt: new Date().toISOString() },
  };
  useAppStore.getState().completeOnboarding(action);
  void flushSync();
}

/** Send every pending action. On failure, retry with backoff (2s, 4s, 8s, capped at 30s). */
export async function flushSync(): Promise<void> {
  const store = useAppStore.getState();
  if (LOCAL_ONLY) {
    store.setMode("local");
    return;
  }
  if (flushing || store.pending.length === 0) return;
  flushing = true;
  try {
    await ensureAnonymousSession();
    const actions = useAppStore.getState().pending;
    const res = await fetch("/api/sync", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ actions }),
    });
    if (res.status === 401) {
      // The stored session no longer maps to a server user. Start a fresh anonymous session, then retry.
      await resetAnonymousSession();
      throw new Error("session rejected; starting a fresh anonymous session");
    }
    if (!res.ok) throw new Error(`sync failed with ${res.status}`);
    const body = (await res.json()) as { stats: { kiwis: number; hearts: number } };
    failures = 0;
    useAppStore.getState().ackSync(actions.map((a) => a.id));
    useAppStore.getState().reconcile(body.stats);
    useAppStore.getState().setMode("cloud");
  } catch (error) {
    failures += 1;
    console.warn("Sync deferred", error instanceof Error ? error.message : error);
    if (failures >= MAX_BEFORE_LOCAL) useAppStore.getState().setMode("local");
    scheduleRetry();
  } finally {
    flushing = false;
  }
}

function scheduleRetry(): void {
  if (timer) return;
  const delay = Math.min(2_000 * 2 ** (failures - 1), 30_000);
  timer = setTimeout(() => {
    timer = null;
    void flushSync();
  }, delay);
}
