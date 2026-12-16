"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { TABS } from "@/components/fz/tab-bar";
import { recallTabScroll, scrollRange, writeScroll } from "@/lib/tab-scroll";

/**
 * Restores a tab's scroll position when the learner returns to it. Restoring waits for the page content to be tall
 * enough, because tab pages load their content after mount. Only tab roots are restored. Other pages start at the top.
 * The position is recorded by the tab bar at the moment the learner presses a tab (see tab-bar.tsx).
 */
const tabRoots = new Set(TABS.map((tab) => tab.href));
const RESTORE_WINDOW_MS = 1500;

export function TabScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (!tabRoots.has(pathname)) return;
    const remembered = recallTabScroll(pathname);
    if (remembered === undefined || remembered <= 0) return;

    const started = performance.now();
    let frame = 0;
    const tryRestore = () => {
      const reachable = scrollRange() >= remembered;
      if (reachable || performance.now() - started > RESTORE_WINDOW_MS) {
        writeScroll(remembered);
        return;
      }
      frame = requestAnimationFrame(tryRestore);
    };
    frame = requestAnimationFrame(tryRestore);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
