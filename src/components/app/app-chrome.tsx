"use client";

import { TopBar } from "@/components/fz";
import { useAppStore } from "@/lib/store/app-store";

/** Top row: hearts, kiwis and the avatar, from the store (MASTER_PROMPT_V2 §8.4). */
export function AppTopBar() {
  const hearts = useAppStore((s) => s.hearts);
  const kiwis = useAppStore((s) => s.kiwis);
  return <TopBar hearts={hearts} kiwis={kiwis} />;
}
