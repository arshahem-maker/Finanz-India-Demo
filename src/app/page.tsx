"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Wordmark } from "@/components/brand/wordmark";
import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";

/** Root: returning users go to Home, new visitors go to onboarding. Brand card while deciding. */
export default function RootPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const onboardedAt = useAppStore((s) => s.onboardedAt);

  useEffect(() => {
    if (!hydrated) return;
    router.replace(onboardedAt ? "/home" : "/start");
  }, [hydrated, onboardedAt, router]);

  return (
    <main className="bg-forest-700 flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center text-white">
      <Wordmark />
      <p className="max-w-xs text-white/80">Know your money, choose your life.</p>
    </main>
  );
}
