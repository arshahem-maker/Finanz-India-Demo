"use client";

import { useAppStore, type PendingLesson } from "./app-store";
import type { StreakState } from "@/lib/gamification";

let flushing = false;
let retry: ReturnType<typeof setTimeout> | null = null;
let failures = 0;
let controller: AbortController | null = null;
let sealed = false;

/** Read the existing session only. Never create or switch an identity for queued work. */
export async function currentLessonOwner(): Promise<string | null> {
  // Local demo mode has no cloud session, so the browser client is not loaded at all.
  if (process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE === "true") return null;
  try {
    const { createSupabaseBrowserClient } = await import("@/lib/supabase/browser");
    return (await createSupabaseBrowserClient().auth.getSession()).data.session?.user.id ?? null;
  } catch {
    return null;
  }
}

/** While sealed (during erasure), no queued work starts. Queued items stay on the device until unsealed. */
export function sealLessonSync(): void {
  sealed = true;
  cancelLessonSync();
}

export function unsealLessonSync(): void {
  sealed = false;
}

export function cancelLessonSync(): void {
  controller?.abort();
  if (retry) clearTimeout(retry);
  retry = null;
}

export async function flushLessonSync(): Promise<void> {
  if (sealed || flushing || process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE === "true") return;
  flushing = true;
  controller = new AbortController();
  try {
    const userId = await currentLessonOwner();
    if (!userId || controller.signal.aborted) return;
    const actions = useAppStore.getState().pendingLessons.filter((item) => item.userId === userId);
    for (const action of actions) {
      if (controller.signal.aborted || (await currentLessonOwner()) !== userId || !useAppStore.getState().pendingLessons.some((item) => item.operationId === action.operationId)) return;
      const response = await fetch("/api/lessons/complete", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ lessonId: action.lessonId, expectedUserId: action.userId, attempts: action.attempts, polls: action.polls ?? [], checklists: action.checklists ?? [], operationId: action.operationId }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Completion sync failed (${response.status})`);
      const body = await response.json() as { stats: { kiwis: number; hearts: number; streak?: StreakState } };
      if (controller.signal.aborted || (await currentLessonOwner()) !== userId || !useAppStore.getState().pendingLessons.some((item) => item.operationId === action.operationId)) return;
      useAppStore.getState().ackLesson(action.operationId);
      useAppStore.getState().reconcile(body.stats);
    }
    failures = 0;
  } catch (error) {
    if (controller?.signal.aborted) return;
    failures += 1;
    console.warn("Lesson sync deferred", error instanceof Error ? error.message : error);
    if (!retry) retry = setTimeout(() => { retry = null; void flushLessonSync(); }, Math.min(30000, 2000 * 2 ** Math.min(failures - 1, 4)) + Math.random() * 500);
  } finally { flushing = false; controller = null; }
}

export function queueLessonSync(action: PendingLesson): void {
  useAppStore.getState().queueLesson(action);
  void flushLessonSync();
}
