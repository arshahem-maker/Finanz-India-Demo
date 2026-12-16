import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
// These tests cover the cloud sync path. CI sets NEXT_PUBLIC_FORCE_LOCAL_MODE, which the queue checks when it flushes.
vi.hoisted(() => vi.stubEnv("NEXT_PUBLIC_FORCE_LOCAL_MODE", "false"));
afterAll(() => vi.unstubAllEnvs());
import { useAppStore } from "./app-store";

const session = vi.hoisted(() => ({ id: "user-a" as string | null }));
vi.mock("@/lib/supabase/browser", () => ({
  createSupabaseBrowserClient: () => ({
    auth: {
      getSession: async () => ({
        data: { session: session.id ? { user: { id: session.id } } : null },
      }),
    },
  }),
}));
import { cancelLessonSync, flushLessonSync } from "./lesson-sync";

const item = {
  operationId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  lessonId: "sip-what-is-investing",
  userId: "user-a",
  attempts: [],
};
describe("lesson queue session isolation", () => {
  beforeEach(() => {
    cancelLessonSync();
    useAppStore.getState().resetAll();
    session.id = "user-a";
    vi.restoreAllMocks();
  });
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
    const fetch = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response(JSON.stringify({ stats: { kiwis: 10, hearts: 5 } }), { status: 200 }),
      );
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
      const fetch = vi
        .spyOn(globalThis, "fetch")
        .mockRejectedValueOnce(new Error("offline"))
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ stats: { kiwis: 10, hearts: 5 } }), { status: 200 }),
        );
      await flushLessonSync();
      expect(useAppStore.getState().pendingLessons).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(3000);
      expect(fetch).toHaveBeenCalledTimes(2);
      expect(JSON.parse(String(fetch.mock.calls[0][1]?.body)).operationId).toBe(
        JSON.parse(String(fetch.mock.calls[1][1]?.body)).operationId,
      );
      expect(useAppStore.getState().pendingLessons).toHaveLength(0);
    } finally {
      cancelLessonSync();
      vi.useRealTimers();
    }
  });
});

describe("erasure seal", () => {
  beforeEach(() => {
    useAppStore.getState().resetAll();
    session.id = "user-a";
    vi.restoreAllMocks();
  });
  it("sending waits while sealed, and resumes once unsealed", async () => {
    const { sealLessonSync, unsealLessonSync } = await import("./lesson-sync");
    useAppStore.getState().queueLesson(item);
    sealLessonSync();
    const fetch = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response(JSON.stringify({ stats: { kiwis: 10, hearts: 5 } }), { status: 200 }),
      );
    await flushLessonSync();
    expect(fetch).not.toHaveBeenCalled();
    expect(useAppStore.getState().pendingLessons).toHaveLength(1);
    unsealLessonSync();
    await flushLessonSync();
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

describe("queue recovery (Radar P01)", () => {
  const second = {
    ...item,
    operationId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    lessonId: "sip-habit-not-hype",
  };
  const ok = (kiwis: number) =>
    new Response(JSON.stringify({ stats: { kiwis, hearts: 5 } }), { status: 200 });
  const rejected = (status: number, code: string) =>
    new Response(JSON.stringify({ error: { code, message: "no" } }), { status });

  beforeEach(() => {
    cancelLessonSync();
    useAppStore.getState().resetAll();
    session.id = "user-a";
    vi.restoreAllMocks();
  });
  afterAll(() => cancelLessonSync());

  it("quarantines an action the server rejects for good, and still sends the next one", async () => {
    useAppStore.getState().queueLesson(item);
    useAppStore.getState().queueLesson(second);
    const fetch = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(rejected(400, "incomplete_assessment"))
      .mockResolvedValueOnce(ok(30));
    await flushLessonSync();
    expect(fetch).toHaveBeenCalledTimes(2);
    const left = useAppStore.getState().pendingLessons;
    expect(left).toHaveLength(1);
    expect(left[0].operationId).toBe(item.operationId);
    expect(left[0].quarantine?.code).toBe("incomplete_assessment");
  });

  it("does not resend a quarantined action, even on a later flush", async () => {
    useAppStore.getState().queueLesson(item);
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(rejected(404, "unknown_lesson"));
    await flushLessonSync();
    await flushLessonSync();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("waits for the Retry-After the server asks for, not the default backoff", async () => {
    vi.useFakeTimers();
    try {
      useAppStore.getState().queueLesson(item);
      const fetch = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValueOnce(
          new Response("busy", { status: 429, headers: { "retry-after": "7" } }),
        )
        .mockResolvedValueOnce(ok(10));
      await flushLessonSync();
      await vi.advanceTimersByTimeAsync(6000);
      expect(fetch).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(1500);
      expect(fetch).toHaveBeenCalledTimes(2);
      expect(useAppStore.getState().pendingLessons).toHaveLength(0);
    } finally {
      cancelLessonSync();
      vi.useRealTimers();
    }
  });

  it("keeps the optimistic balance while a later action still waits, and applies the newest balance once drained", async () => {
    useAppStore.setState({ kiwis: 40 });
    useAppStore.getState().queueLesson(item);
    useAppStore.getState().queueLesson(second);
    const fetch = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(ok(20))
      .mockResolvedValueOnce(new Response("down", { status: 503 }));
    await flushLessonSync();
    expect(useAppStore.getState().kiwis).toBe(40);
    expect(useAppStore.getState().pendingLessons).toHaveLength(1);

    fetch.mockReset();
    fetch.mockResolvedValueOnce(ok(35));
    await flushLessonSync();
    expect(useAppStore.getState().kiwis).toBe(35);
    expect(useAppStore.getState().pendingLessons).toHaveLength(0);
  });

  it("does not send or retry when the session is gone (401), and keeps the work on the device", async () => {
    vi.useFakeTimers();
    try {
      useAppStore.getState().queueLesson(item);
      const fetch = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValue(new Response("", { status: 401 }));
      await flushLessonSync();
      await vi.advanceTimersByTimeAsync(60000);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(useAppStore.getState().pendingLessons).toHaveLength(1);
      expect(useAppStore.getState().pendingLessons[0].quarantine).toBeUndefined();
    } finally {
      cancelLessonSync();
      vi.useRealTimers();
    }
  });

  it("drains work added while awaiting a previous response", async () => {
    useAppStore.getState().queueLesson(item);
    const fetch = vi
      .spyOn(globalThis, "fetch")
      .mockImplementationOnce(async () => {
        useAppStore.getState().queueLesson(second);
        return ok(20);
      })
      .mockResolvedValueOnce(ok(40));
    await flushLessonSync();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(useAppStore.getState().pendingLessons).toEqual([]);
    expect(useAppStore.getState().kiwis).toBe(40);
  });
  it("does not retry a session conflict on a timer", async () => {
    vi.useFakeTimers();
    try {
      useAppStore.getState().queueLesson(item);
      const fetch = vi
        .spyOn(globalThis, "fetch")
        .mockImplementation(async () => rejected(409, "session_changed"));
      await flushLessonSync();
      await vi.advanceTimersByTimeAsync(8000);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(useAppStore.getState().pendingLessons).toEqual([item]);
    } finally {
      cancelLessonSync();
      vi.useRealTimers();
    }
  });
});
