"use client";

import { usePathname } from "next/navigation";

import { TopBar } from "@/components/fz";
import { useAppStore } from "@/lib/store/app-store";

// The top row shows on Home, Academy, News and Shop only (MASTER_PROMPT_V2 §8.4). Other screens have their own headers.
const TOP_BAR_ROUTES = ["/home", "/academy", "/news", "/shop"];

/** Top row: hearts, kiwis and the avatar, from the store (MASTER_PROMPT_V2 §8.4). */
export function AppTopBar() {
  const pathname = usePathname();
  const hearts = useAppStore((s) => s.hearts);
  const kiwis = useAppStore((s) => s.kiwis);
  const shown = TOP_BAR_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
  if (!shown) return null;
  return <TopBar hearts={hearts} kiwis={kiwis} />;
}
