"use client";

import { useAppStore, type PendingLesson } from "./app-store";
import type { StreakState } from "@/lib/gamification";

type Stats = { kiwis: number; hearts: number; streak?: StreakState };

let flushing = false;
let retry: ReturnType<typeof setTimeout> | null = null;
let failures = 0;
let controller: AbortController | null = null;
let sealed = false;

/** Statuses a retry cannot fix. The item is quarantined on the device and the rest of the queue carries on. */
const PERMANENT = new Set([400, 403, 404, 422]);
const MAX_RETRY_AFTER_MS = 60_000;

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

type SendResult =
  | { kind: "ok"; stats: Stats }
  | { kind: "quarantine"; code: string }
  | { kind: "session" }
  | { kind: "retry"; retryAfterMs: number | null };

async function sendLesson(action: PendingLesson, signal: AbortSignal): Promise<SendResult> {
  let response: Response;
  try {
    response = await fetch("/api/lessons/complete", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        lessonId: action.lessonId,
        expectedUserId: action.userId,
        attempts: action.attempts,
        polls: action.polls ?? [],
        checklists: action.checklists ?? [],
        operationId: action.operationId,
      }),
      signal,
    });
  } catch (error) {
    if (signal.aborted) throw error; // the caller stops quietly on an aborted flush
    return { kind: "retry", retryAfterMs: null }; // offline or the network dropped: the same operation id is safe to resend
  }

  if (response.ok) {
    const body = (await response.json().catch(() => null)) as { stats?: Stats } | null;
    // A success without stats is treated as transient: the server is idempotent per operation id, so a resend is safe.
    if (!body?.stats) return { kind: "retry", retryAfterMs: null };
    return { kind: "ok", stats: body.stats };
  }
  if (response.status === 401 || response.status === 409) return { kind: "session" };
  if (PERMANENT.has(response.status)) {
    const body = (await response.json().catch(() => null)) as { error?: { code?: string } } | null;
    return { kind: "quarantine", code: body?.error?.code ?? `http_${response.status}` };
  }
  const header = Number(response.headers.get("retry-after"));
  const retryAfterMs =
    Number.isFinite(header) && header > 0 ? Math.min(header * 1000, MAX_RETRY_AFTER_MS) : null;
  return { kind: "retry", retryAfterMs };
}

function pendingFor(userId: string): PendingLesson[] {
  return useAppStore
    .getState()
    .pendingLessons.filter((item) => item.userId === userId && !item.quarantine);
}

export async function flushLessonSync(): Promise<void> {
  if (sealed || flushing || process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE === "true") return;
  flushing = true;
  controller = new AbortController();
  const { signal } = controller;
  let transient: { retryAfterMs: number | null } | null = null;
  let newest: Stats | null = null;
  let newestSentAt = 0;
  try {
    const userId = await currentLessonOwner();
    if (!userId || signal.aborted) return;
    const stillOwned = async (operationId: string) =>
      !signal.aborted &&
      (await currentLessonOwner()) === userId &&
      pendingFor(userId).some((item) => item.operationId === operationId);

    // Re-read after each await so a concurrent enqueue cannot strand new work.
    for (let count = 0; count < 32; count += 1) {
      const action = pendingFor(userId)[0];
      if (!action) break;
      if (!(await stillOwned(action.operationId))) return;
      const sentAt = Date.now();
      const result = await sendLesson(action, signal);
      if (signal.aborted || !(await stillOwned(action.operationId))) return;

      if (result.kind === "ok") {
        useAppStore.getState().ackLesson(action.operationId);
        // The server replies in order for one owner, so the last reply is the newest balance.
        newest = result.stats;
        newestSentAt = sentAt;
        continue;
      }
      if (result.kind === "quarantine") {
        // One bad item must not hold up the others. It stays on the device with its reason.
        useAppStore.getState().quarantineLesson(action.operationId, result.code);
        continue;
      }
      if (result.kind === "session") return; // not signed in for this owner: keep everything and wait for a session
      transient = { retryAfterMs: result.retryAfterMs };
      break;
    }

    // Reconcile the balance only when nothing sendable is left, so an optimistic reward still waiting in the queue is not wiped.
    if (newest && pendingFor(userId).length === 0)
      useAppStore.getState().reconcile(newest, newestSentAt);
    if (!transient) {
      failures = 0;
      if (pendingFor(userId).length) queueMicrotask(() => void flushLessonSync());
    }
  } catch (error) {
    if (signal.aborted) return;
    transient = { retryAfterMs: null };
    console.warn("Lesson sync deferred", error instanceof Error ? error.message : error);
  } finally {
    flushing = false;
    controller = null;
    if (transient && !retry && !signal.aborted) {
      failures += 1;
      const backoff = Math.min(30000, 2000 * 2 ** Math.min(failures - 1, 4)) + Math.random() * 500;
      const delay = transient.retryAfterMs ?? backoff;
      retry = setTimeout(() => {
        retry = null;
        void flushLessonSync();
      }, delay);
    }
  }
}

export function queueLessonSync(action: PendingLesson): void {
  useAppStore.getState().queueLesson(action);
  void flushLessonSync();
}
