"use client";

import { ensureAnonymousSession } from "@/lib/supabase/anonymous";
import { currentLessonOwner, sealLessonSync, unsealLessonSync } from "./lesson-sync";
import { useAppStore, type OnboardingAnswers, type SyncAction } from "./app-store";

const LOCAL_ONLY = process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE === "true";
let failures = 0;
let timer: ReturnType<typeof setTimeout> | null = null;
let flushing = false;
let controller: AbortController | null = null;
let generation = 0;
let sealed = false;

/** A new action may bind once to the session that performs its first sync. */
export function submitOnboarding(answers: OnboardingAnswers): void {
  const action: SyncAction = {
    type: "onboarding", id: crypto.randomUUID(), ownerId: null, allowInitialBinding: true,
    answers: { ...answers, isAdult: true, onboardedAt: new Date().toISOString() },
  };
  useAppStore.getState().completeOnboarding(action);
  void flushSync();
}

/** Seals every queue while data is being erased. Unseal only after the erase succeeds or is abandoned. */
export function sealSync(): void {
  sealed = true;
  sealLessonSync();
  cancelOnboardingSync();
}

export function unsealSync(): void {
  sealed = false;
  unsealLessonSync();
}

export function cancelOnboardingSync(): void {
  generation += 1;
  controller?.abort();
  if (timer) clearTimeout(timer);
  timer = null;
}

/** Never reassign a queued action after it has been bound to an anonymous user. */
export async function flushSync(): Promise<void> {
  const store = useAppStore.getState();
  if (LOCAL_ONLY) { store.setMode("local"); return; }
  if (sealed || flushing || store.pending.length === 0) return;
  flushing = true;
  const run = generation;
  controller = new AbortController();
  try {
    const user = await ensureAnonymousSession();
    if (!user || run !== generation || controller.signal.aborted) return;
    for (const action of useAppStore.getState().pending) {
      if (!action.ownerId && action.allowInitialBinding) useAppStore.getState().bindSyncOwner(action.id, user.id);
    }
    const actions = useAppStore.getState().pending.filter((action) => action.ownerId === user.id);
    if (!actions.length || (await currentLessonOwner()) !== user.id || run !== generation) return;
    const res = await fetch("/api/sync", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ actions }), signal: controller.signal,
    });
    if (!res.ok) throw new Error(`sync failed with ${res.status}`);
    const body = (await res.json()) as { stats: { kiwis: number; hearts: number } };
    if (run !== generation || (await currentLessonOwner()) !== user.id) return;
    failures = 0;
    useAppStore.getState().ackSync(actions.map((a) => a.id));
    useAppStore.getState().reconcile(body.stats);
    useAppStore.getState().setMode("cloud");
  } catch (error) {
    if (run !== generation || controller?.signal.aborted) return;
    failures += 1;
    console.warn("Onboarding sync deferred", error instanceof Error ? error.message : error);
    if (!timer) timer = setTimeout(() => { timer = null; void flushSync(); }, Math.min(30_000, 2000 * 2 ** Math.min(failures - 1, 4)) + Math.random() * 500);
  } finally { flushing = false; controller = null; }
}
