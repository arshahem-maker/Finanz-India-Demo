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

  // The splash is static and holds no personal data, so it renders before hydration too. That keeps
  // the headline (the LCP element) on screen without waiting for the JavaScript. Returning users are
  // redirected to Home as soon as the device copy loads.
  if (hydrated && onboardedAt) return <div aria-hidden="true" className="min-h-dvh bg-forest-night" />;
  return <Splash />;
}
