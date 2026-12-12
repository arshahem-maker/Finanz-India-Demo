"use client";

import { useSyncExternalStore } from "react";

import { useAppStore } from "./app-store";

/** False on the server and until localStorage has been read, so screens never flash stale state. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useAppStore.persist.onFinishHydration(onChange),
    () => useAppStore.persist.hasHydrated(),
    () => false,
  );
}
