"use client";

import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";

/** Shown when the app runs on localStorage only (§5.2.3). Visible, never silent. */
export function OfflineBanner() {
  const hydrated = useHydrated();
  const mode = useAppStore((s) => s.mode);
  if (!hydrated || mode !== "local") return null;
  return (
    <div
      role="status"
      className="text-forest-700 bg-lime-100 px-4 py-2 text-center text-xs font-semibold"
    >
      Offline demo mode. Progress saved on this device.
    </div>
  );
}
