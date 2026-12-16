import { afterEach, describe, expect, it, vi } from "vitest";

// The persistence layer needs browser storage. Node has none, so give the store an in-memory one before it loads.
vi.hoisted(() => {
  const records = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => records.get(key) ?? null,
    setItem: (key: string, value: string) => void records.set(key, value),
    removeItem: (key: string) => void records.delete(key),
    clear: () => records.clear(),
    key: (index: number) => [...records.keys()][index] ?? null,
    get length() {
      return records.size;
    },
  });
});

import { attachCrossTabSync, STORE_KEY, useAppStore } from "./app-store";

describe("server balance is applied only when it is newer (Radar P01)", () => {
  afterEach(() => useAppStore.getState().resetAll());

  it("applies a reply when no send time is given (practice screen before this guard)", () => {
    useAppStore.getState().reconcile({ kiwis: 25, hearts: 4 });
    expect(useAppStore.getState().kiwis).toBe(25);
    expect(useAppStore.getState().confirmedAt).toBeGreaterThan(0);
  });

  it("applies a reply whose request was sent after the last confirmed balance", () => {
    useAppStore.setState({ confirmedAt: 1_000 });
    useAppStore.getState().reconcile({ kiwis: 40, hearts: 5 }, 2_000);
    expect(useAppStore.getState().kiwis).toBe(40);
  });

  it("ignores a stale reply: a balance was confirmed after that request was sent (for example by another tab)", () => {
    useAppStore.setState({ kiwis: 90, hearts: 5, confirmedAt: 3_000 });
    useAppStore.getState().reconcile({ kiwis: 10, hearts: 2 }, 2_000);
    expect(useAppStore.getState().kiwis).toBe(90);
    expect(useAppStore.getState().hearts).toBe(5);
    expect(useAppStore.getState().confirmedAt).toBe(3_000);
  });
});

describe("two tabs share one record", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    useAppStore.getState().resetAll();
  });

  it("reloads the stored record when another tab writes it", () => {
    const listeners: Array<(event: { key: string | null }) => void> = [];
    const target = {
      addEventListener: (type: string, listener: (event: { key: string | null }) => void) => {
        if (type === "storage") listeners.push(listener);
      },
    };
    attachCrossTabSync(target as unknown as Pick<Window, "addEventListener">);
    const rehydrate = vi.spyOn(useAppStore.persist, "rehydrate").mockResolvedValue(undefined);

    listeners[0]({ key: STORE_KEY });
    expect(rehydrate).toHaveBeenCalledTimes(1);

    listeners[0]({ key: "some-other-key" });
    expect(rehydrate).toHaveBeenCalledTimes(1);
  });
});

describe("shop reconciliation", () => {
  afterEach(() => useAppStore.getState().resetAll());
  it("does not undo a purchase when a pre-purchase lesson response arrives late", () => {
    useAppStore.getState().applyShop({ kiwis: 5, owned: ["theme"] });
    useAppStore.getState().reconcile({ kiwis: 105, hearts: 5 }, 1);
    expect(useAppStore.getState().kiwis).toBe(5);
  });
  it("keeps the freeze purchased during an in-flight lesson", () => {
    const streak = { ...useAppStore.getState().streak, freezes: 2 };
    useAppStore.getState().applyShopStats({ kiwis: 10, streak });
    useAppStore
      .getState()
      .reconcile({ kiwis: 110, hearts: 4, streak: { ...streak, freezes: 1 } }, 1);
    expect(useAppStore.getState().streak.freezes).toBe(2);
  });
});
