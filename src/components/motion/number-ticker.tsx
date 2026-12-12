"use client";

import { useEffect, useState } from "react";
import { animate, useReducedMotion } from "motion/react";

/** Rolls a number up to `value` over ~600 ms. Jumps straight to the value under reduced motion. */
export function NumberTicker({ value, className }: { value: number; className?: string }) {
  const reduced = useReducedMotion();
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const controls = animate(0, value, {
      duration: 0.6,
      ease: "easeOut",
      onUpdate: (latest) => setAnimated(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, reduced]);

  // Under reduced motion the value is shown directly, with no frame-by-frame updates.
  const shown = reduced ? value : animated;
  return <span className={`tabular-nums ${className ?? ""}`}>{shown.toLocaleString("en-IN")}</span>;
}
