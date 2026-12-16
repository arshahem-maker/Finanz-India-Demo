"use client";

import { lazy } from "react";
import { usePathname } from "next/navigation";

// Importing the learner store hydrates and persists it. Keep the entire dependency
// graph outside the lab, even before React effects run.
const LearnerShell = lazy(() => import("./learner-shell"));

export function SurfaceBoundary({ children }: { children: React.ReactNode }) {
  if (usePathname().split("/")[1] === "lab") return children;
  return <LearnerShell>{children}</LearnerShell>;
}
