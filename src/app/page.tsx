"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Splash } from "@/components/onboarding/splash";
import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";

/** Root: returning users go to Home. New visitors see the splash (MASTER_PROMPT_V2 §9.1). */
export default function RootPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const onboardedAt = useAppStore((s) => s.onboardedAt);

  useEffect(() => {
    if (hydrated && onboardedAt) router.replace("/home");
  }, [hydrated, onboardedAt, router]);

  if (!hydrated || onboardedAt) return <div aria-hidden="true" className="min-h-dvh bg-forest-night" />;
  return <Splash />;
}
