import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
// These tests cover the cloud sync path. CI sets NEXT_PUBLIC_FORCE_LOCAL_MODE, which sync.ts reads at import.
vi.hoisted(() => vi.stubEnv("NEXT_PUBLIC_FORCE_LOCAL_MODE", "false"));
afterAll(() => vi.unstubAllEnvs());
import { useAppStore, type SyncAction } from "./app-store";
const identities = vi.hoisted(() => ({ cached: "11111111-1111-4111-8111-111111111111", current: "11111111-1111-4111-8111-111111111111" as string | null }));
vi.mock("@/lib/supabase/anonymous", () => ({ ensureAnonymousSession: async () => ({ id: identities.cached }) }));
vi.mock("./lesson-sync", () => ({ currentLessonOwner: async () => identities.current }));
import { cancelOnboardingSync, flushSync } from "./sync";
const action: SyncAction = { type: "onboarding", id: "test-action", ownerId: null, allowInitialBinding: true, answers: { isAdult: true, onboardedAt: "2026-12-01T10:00:00Z" } };
describe("onboarding sync identity", () => {
  beforeEach(() => { cancelOnboardingSync(); useAppStore.getState().resetAll(); vi.restoreAllMocks(); identities.current = identities.cached; });
  it("binds a new action once and sends the expected user id", async () => {
    useAppStore.getState().completeOnboarding(action);
    const fetch = vi.spyOn(globalThis,"fetch").mockResolvedValue(new Response(JSON.stringify({ stats: { kiwis: 20, hearts: 5 } }), { status: 200 }));
    await flushSync();
    expect(JSON.parse(String(fetch.mock.calls[0][1]?.body)).actions[0].ownerId).toBe(identities.cached);
    expect(useAppStore.getState().pending).toHaveLength(0);
  });
  it("never rebinds an existing action or sends it using another session", async () => {
    useAppStore.getState().completeOnboarding({ ...action, ownerId: "22222222-2222-4222-8222-222222222222", allowInitialBinding: false });
    const fetch = vi.spyOn(globalThis,"fetch");
    await flushSync();
    expect(fetch).not.toHaveBeenCalled();
    expect(useAppStore.getState().pending).toHaveLength(1);
  });
  it("does not assign old unbound legacy actions to a new session", async () => {
    useAppStore.getState().completeOnboarding({ ...action, ownerId: undefined, allowInitialBinding: undefined });
    const fetch = vi.spyOn(globalThis,"fetch");
    await flushSync();
    expect(fetch).not.toHaveBeenCalled();
    expect(useAppStore.getState().pending[0].ownerId).toBeUndefined();
  });
});
