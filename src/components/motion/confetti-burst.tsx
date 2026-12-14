"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";

import { BRAND } from "@/lib/brand-colors";

const PALETTE = [BRAND.lime, BRAND.limeSoft, BRAND.white, BRAND.saffron];

/** One confetti burst on mount, in the Finanz palette. Skipped under prefers-reduced-motion (§7.5). */
export function ConfettiBurst() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    void confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.6 },
      colors: PALETTE,
      disableForReducedMotion: true,
    });
  }, []);
  return null;
}
