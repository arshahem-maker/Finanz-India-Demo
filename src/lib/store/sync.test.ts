import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
// These tests cover the cloud sync path. CI sets NEXT_PUBLIC_FORCE_LOCAL_MODE, which sync.ts reads at import.
vi.hoisted(() => vi.stubEnv("NEXT_PUBLIC_FORCE_LOCAL_MODE", "false"));
afterAll(() => vi.unstubAllEnvs());
import { useAppStore, type SyncAction } from "./app-store";
const identities = vi.hoisted(() => ({
  cached: "11111111-1111-4111-8111-111111111111",
  current: "11111111-1111-4111-8111-111111111111" as string | null,
}));
vi.mock("@/lib/supabase/anonymous", () => ({
  ensureAnonymousSession: async () => ({ id: identities.cached }),
}));
vi.mock("./lesson-sync", () => ({ currentLessonOwner: async () => identities.current }));
import { cancelOnboardingSync, flushSync } from "./sync";
const action: SyncAction = {
  type: "onboarding",
  id: "test-action",
  ownerId: null,
  allowInitialBinding: true,
  answers: { isAdult: true, onboardedAt: "2026-12-01T10:00:00Z" },
};
describe("onboarding sync identity", () => {
  beforeEach(() => {
    cancelOnboardingSync();
    useAppStore.getState().resetAll();
    vi.restoreAllMocks();
    identities.current = identities.cached;
  });
  it("binds a new action once and sends the expected user id", async () => {
    useAppStore.getState().completeOnboarding(action);
    const fetch = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response(JSON.stringify({ stats: { kiwis: 20, hearts: 5 } }), { status: 200 }),
      );
    await flushSync();
    expect(JSON.parse(String(fetch.mock.calls[0][1]?.body)).actions[0].ownerId).toBe(
      identities.cached,
    );
    expect(useAppStore.getState().pending).toHaveLength(0);
  });
  it("never rebinds an existing action or sends it using another session", async () => {
    useAppStore.getState().completeOnboarding({
      ...action,
      ownerId: "22222222-2222-4222-8222-222222222222",
      allowInitialBinding: false,
    });
    const fetch = vi.spyOn(globalThis, "fetch");
    await flushSync();
    expect(fetch).not.toHaveBeenCalled();
    expect(useAppStore.getState().pending).toHaveLength(1);
  });
  it("does not assign old unbound legacy actions to a new session", async () => {
    useAppStore
      .getState()
      .completeOnboarding({ ...action, ownerId: undefined, allowInitialBinding: undefined });
    const fetch = vi.spyOn(globalThis, "fetch");
    await flushSync();
    expect(fetch).not.toHaveBeenCalled();
    expect(useAppStore.getState().pending[0].ownerId).toBeUndefined();
  });
});

describe("sync queue recovery (Radar P01)", () => {
  const first: SyncAction = { ...action, id: "first-action" };
  const second: SyncAction = { ...action, id: "second-action" };
  const body = (stats: { kiwis: number; hearts: number }) =>
    new Response(JSON.stringify({ stats }), { status: 200 });

  beforeEach(() => {
    cancelOnboardingSync();
    useAppStore.getState().resetAll();
    vi.restoreAllMocks();
    identities.current = identities.cached;
  });

  it("quarantines an action the server rejects, and still sends the next one", async () => {
    useAppStore.getState().completeOnboarding(first);
    useAppStore.getState().completeOnboarding(second);
    const fetch = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { code: "invalid_body" } }), { status: 400 }),
      )
      .mockResolvedValueOnce(body({ kiwis: 10, hearts: 5 }));
    await flushSync();
    expect(fetch).toHaveBeenCalledTimes(2);
    const left = useAppStore.getState().pending;
    expect(left).toHaveLength(1);
    expect(left[0].id).toBe("first-action");
    expect(left[0].quarantine?.code).toBe("invalid_body");
  });

  it("keeps an action on a temporary failure, without quarantining it", async () => {
    vi.useFakeTimers();
    try {
      useAppStore.getState().completeOnboarding(first);
      const fetch = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValueOnce(new Response("down", { status: 503 }))
        .mockResolvedValueOnce(body({ kiwis: 10, hearts: 5 }));
      await flushSync();
      expect(useAppStore.getState().pending[0].quarantine).toBeUndefined();
      await vi.advanceTimersByTimeAsync(3000);
      expect(fetch).toHaveBeenCalledTimes(2);
      expect(useAppStore.getState().pending).toHaveLength(0);
    } finally {
      cancelOnboardingSync();
      vi.useRealTimers();
    }
  });

  it("does not replace the balance while another action is still waiting", async () => {
    useAppStore.setState({ kiwis: 99 });
    useAppStore.getState().completeOnboarding(first);
    useAppStore.getState().completeOnboarding(second);
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(body({ kiwis: 20, hearts: 5 }))
      .mockResolvedValueOnce(new Response("down", { status: 503 }));
    await flushSync();
    expect(useAppStore.getState().kiwis).toBe(99);
    expect(useAppStore.getState().pending.map((a) => a.id)).toEqual(["second-action"]);
  });

  it("stops without retrying when the session is gone (401)", async () => {
    vi.useFakeTimers();
    try {
      useAppStore.getState().completeOnboarding(first);
      const fetch = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValue(new Response("", { status: 401 }));
      await flushSync();
      await vi.advanceTimersByTimeAsync(60000);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(useAppStore.getState().pending[0].quarantine).toBeUndefined();
    } finally {
      cancelOnboardingSync();
      vi.useRealTimers();
    }
  });

  it("binds a new submission arriving during a flush and sends both in order", async () => {
    useAppStore.getState().completeOnboarding(first);
    const fetch = vi
      .spyOn(globalThis, "fetch")
      .mockImplementationOnce(async () => {
        useAppStore.getState().completeOnboarding({ ...action, id: "later" });
        return new Response(JSON.stringify({ stats: { kiwis: 10, hearts: 5 } }));
      })
      .mockResolvedValueOnce(new Response(JSON.stringify({ stats: { kiwis: 20, hearts: 4 } })));
    await flushSync();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(useAppStore.getState().pending).toEqual([]);
    expect(useAppStore.getState().kiwis).toBe(20);
  });
});
