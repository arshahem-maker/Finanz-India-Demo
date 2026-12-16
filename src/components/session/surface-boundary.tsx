"use client";

import { isSampleSurface } from "@/lib/lab/surface";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store/app-store";
import LearnerShell from "./learner-shell";

/** A client navigation out of a fresh lab must restore the learner before booting sync. */
export function SurfaceBoundary({ children }: { children: React.ReactNode }) {
  const lab = isSampleSurface(usePathname());
  const [leavingLab, setLeavingLab] = useState(lab);
  useEffect(() => {
    if (lab || !leavingLab) return;
    let active = true;
    void Promise.resolve(useAppStore.persist.rehydrate()).then(() => {
      if (active) setLeavingLab(false);
    });
    return () => {
      active = false;
    };
  }, [lab, leavingLab]);
  if (lab && !leavingLab) setLeavingLab(true);
  if (lab) return children;
  if (leavingLab) return null;
  return <LearnerShell>{children}</LearnerShell>;
}
