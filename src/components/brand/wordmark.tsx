"use client";

import { cn } from "@/lib/utils";

/** Finanz logo. Uses the downloaded SVG (white or deep green) with a text fallback. */
export function Wordmark({
  variant = "white",
  className,
}: {
  variant?: "white" | "green";
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center", className)}>
      <img
        src={variant === "white" ? "/brand/finanz-logo-white.svg" : "/brand/finanz-logo-green.svg"}
        alt="Finanz"
        className="h-6 w-auto"
        onError={(event) => {
          event.currentTarget.replaceWith(
            Object.assign(document.createElement("span"), {
              className: "font-display text-2xl uppercase tracking-tight",
              textContent: "FINANZ",
            }),
          );
        }}
      />
    </span>
  );
}
