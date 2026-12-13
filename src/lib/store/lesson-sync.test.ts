import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
// These tests cover the cloud sync path. CI sets NEXT_PUBLIC_FORCE_LOCAL_MODE, which the queue checks when it flushes.
vi.hoisted(() => vi.stubEnv("NEXT_PUBLIC_FORCE_LOCAL_MODE", "false"));
afterAll(() => vi.unstubAllEnvs());
import { useAppStore } from "./app-store";

const session = vi.hoisted(() => ({ id: "user-a" as string | null }));
vi.mock("@/lib/supabase/browser", () => ({
  createSupabaseBrowserClient: () => ({ auth: { getSession: async () => ({ data: { session: session.id ? { user: { id: session.id } } : null } }) } }),
}));
import { cancelLessonSync, flushLessonSync } from "./lesson-sync";

const item = { operationId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", lessonId: "sip-what-is-investing", userId: "user-a", attempts: [] };
describe("lesson queue session isolation", () => {
  beforeEach(() => { cancelLessonSync(); useAppStore.getState().resetAll(); session.id = "user-a"; vi.restoreAllMocks(); });
  it("does not send an action to a different anonymous session", async () => {
    useAppStore.getState().queueLesson(item);
    session.id = "user-b";
    const fetch = vi.spyOn(globalThis, "fetch");
    await flushLessonSync();
    expect(fetch).not.toHaveBeenCalled();
    expect(useAppStore.getState().pendingLessons).toHaveLength(1);
  });
  it("retries for the original session with the same operation id and clears it after acknowledgement", async () => {
    useAppStore.getState().queueLesson(item);
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ stats: { kiwis: 10, hearts: 5 } }), { status: 200 }));
    await flushLessonSync();
    expect(JSON.parse(String(fetch.mock.calls[0][1]?.body)).operationId).toBe(item.operationId);
    expect(useAppStore.getState().pendingLessons).toHaveLength(0);
  });
  it("keeps actions with an unknown owner on the device", async () => {
    useAppStore.getState().queueLesson({ ...item, userId: null });
    const fetch = vi.spyOn(globalThis, "fetch");
    await flushLessonSync();
    expect(fetch).not.toHaveBeenCalled();
    expect(useAppStore.getState().pendingLessons).toHaveLength(1);
  });
  it("keeps an offline operation and retries the same id after connectivity returns", async () => {
    vi.useFakeTimers();
    try {
      useAppStore.getState().queueLesson(item);
      const fetch = vi.spyOn(globalThis, "fetch")
        .mockRejectedValueOnce(new Error("offline"))
        .mockResolvedValueOnce(new Response(JSON.stringify({ stats: { kiwis: 10, hearts: 5 } }), { status: 200 }));
      await flushLessonSync();
      expect(useAppStore.getState().pendingLessons).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(3000);
      expect(fetch).toHaveBeenCalledTimes(2);
      expect(JSON.parse(String(fetch.mock.calls[0][1]?.body)).operationId).toBe(JSON.parse(String(fetch.mock.calls[1][1]?.body)).operationId);
      expect(useAppStore.getState().pendingLessons).toHaveLength(0);
    } finally { cancelLessonSync(); vi.useRealTimers(); }
  });
});

describe("erasure seal", () => {
  beforeEach(() => { useAppStore.getState().resetAll(); session.id = "user-a"; vi.restoreAllMocks(); });
  it("sending waits while sealed, and resumes once unsealed", async () => {
    const { sealLessonSync, unsealLessonSync } = await import("./lesson-sync");
    useAppStore.getState().queueLesson(item);
    sealLessonSync();
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ stats: { kiwis: 10, hearts: 5 } }), { status: 200 }));
    await flushLessonSync();
    expect(fetch).not.toHaveBeenCalled();
    expect(useAppStore.getState().pendingLessons).toHaveLength(1);
    unsealLessonSync();
    await flushLessonSync();
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
