"use client";

import { ensureAnonymousSession } from "@/lib/supabase/anonymous";
import { currentLessonOwner, sealLessonSync, unsealLessonSync } from "./lesson-sync";
import { useAppStore, type OnboardingAnswers, type SyncAction } from "./app-store";

const LOCAL_ONLY = process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE === "true";
const PERMANENT = new Set([400, 403, 404, 422]);
const MAX_RETRY_AFTER_MS = 60_000;
type Stats = { kiwis: number; hearts: number };

let failures = 0;
let timer: ReturnType<typeof setTimeout> | null = null;
let flushing = false;
let controller: AbortController | null = null;
let generation = 0;
let sealed = false;

/** A new action may bind once to the session that performs its first sync. */
export function submitOnboarding(answers: OnboardingAnswers): void {
  const action: SyncAction = {
    type: "onboarding",
    id: crypto.randomUUID(),
    ownerId: null,
    allowInitialBinding: true,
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

type SendResult =
  | { kind: "ok"; stats: Stats }
  | { kind: "quarantine"; code: string }
  | { kind: "session" }
  | { kind: "retry"; retryAfterMs: number | null };

/** Sends one action on its own, so one rejected action cannot hold back the rest of the queue. */
async function sendAction(action: SyncAction, signal: AbortSignal): Promise<SendResult> {
  let response: Response;
  try {
    response = await fetch("/api/sync", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ actions: [action] }),
      signal,
    });
  } catch (error) {
    if (signal.aborted) throw error;
    return { kind: "retry", retryAfterMs: null };
  }
  if (response.ok) {
    const body = (await response.json().catch(() => null)) as { stats?: Stats } | null;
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

/** Never reassign a queued action after it has been bound to an anonymous user. */
export async function flushSync(): Promise<void> {
  const store = useAppStore.getState();
  if (LOCAL_ONLY) {
    store.setMode("local");
    return;
  }
  if (sealed || flushing || store.pending.length === 0) return;
  flushing = true;
  const run = generation;
  controller = new AbortController();
  const { signal } = controller;
  let transient: { retryAfterMs: number | null } | null = null;
  let newest: Stats | null = null;
  let newestSentAt = 0;
  try {
    const user = await ensureAnonymousSession();
    if (!user || run !== generation || signal.aborted) return;
    const owned = () =>
      useAppStore
        .getState()
        .pending.filter((action) => action.ownerId === user.id && !action.quarantine);

    // Re-read after each await so a concurrent enqueue cannot strand new work.
    for (let count = 0; count < 32; count += 1) {
      for (const action of useAppStore.getState().pending) {
        if (!action.ownerId && action.allowInitialBinding)
          useAppStore.getState().bindSyncOwner(action.id, user.id);
      }
      const action = owned()[0];
      if (!action) break;
      if (run !== generation || signal.aborted || (await currentLessonOwner()) !== user.id) return;
      const sentAt = Date.now();
      const result = await sendAction(action, signal);
      if (run !== generation || signal.aborted || (await currentLessonOwner()) !== user.id) return;

      if (result.kind === "ok") {
        useAppStore.getState().ackSync([action.id]);
        newest = result.stats;
        newestSentAt = sentAt;
        useAppStore.getState().setMode("cloud");
        continue;
      }
      if (result.kind === "quarantine") {
        useAppStore.getState().quarantineSync(action.id, result.code);
        continue;
      }
      if (result.kind === "session") return;
      transient = { retryAfterMs: result.retryAfterMs };
      break;
    }

    // Replace the balance only when nothing sendable is left, so an optimistic purchase that is still queued is not wiped.
    if (newest && owned().length === 0) useAppStore.getState().reconcile(newest, newestSentAt);
    if (!transient) {
      failures = 0;
      if (owned().length) queueMicrotask(() => void flushSync());
    }
  } catch (error) {
    if (run !== generation || signal.aborted) return;
    transient = { retryAfterMs: null };
    console.warn("Onboarding sync deferred", error instanceof Error ? error.message : error);
  } finally {
    flushing = false;
    controller = null;
    if (transient && run === generation && !timer) {
      failures += 1;
      const backoff = Math.min(30_000, 2000 * 2 ** Math.min(failures - 1, 4)) + Math.random() * 500;
      timer = setTimeout(() => {
        timer = null;
        void flushSync();
      }, transient.retryAfterMs ?? backoff);
    }
  }
}
