"use client";

import { useState } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";

/** Finanz logo: the downloaded SVG (white or deep green), with a text fallback if it fails to load. */
export function Wordmark({
  variant = "white",
  className,
}: {
  variant?: "white" | "green";
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className={cn("font-display text-2xl tracking-tight uppercase", className)}>
        FINANZ
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center", className)}>
      <Image
        src={variant === "white" ? "/brand/finanz-logo-white.svg" : "/brand/finanz-logo-green.svg"}
        alt="Finanz"
        width={109}
        height={24}
        unoptimized
        className="h-6 w-auto"
        onError={() => setFailed(true)}
      />
    </span>
  );
}
