"use client";

import { useEffect } from "react";

import { useAppStore } from "@/lib/store/app-store";

/** Applies the equipped shop theme to the page. Lime is the default, so no attribute is set for it. */
export function ThemeSync() {
  const theme = useAppStore((s) => s.theme);
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "lime") delete root.dataset.theme;
    else root.dataset.theme = theme;
    return () => {
      delete root.dataset.theme;
    };
  }, [theme]);
  return null;
}
