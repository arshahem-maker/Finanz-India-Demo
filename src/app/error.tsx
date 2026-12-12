"use client";

import { useEffect } from "react";

import { LimeButton } from "@/components/brand/lime-button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled error in route", error.digest ?? error.message);
  }, [error]);

  return (
    <main className="bg-forest-700 flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center text-white">
      <h1 className="font-display text-4xl leading-[0.95] text-lime-500 uppercase">
        Something tripped on the way.
      </h1>
      <p className="max-w-xs text-white/80">Your progress is saved on this device. Try again.</p>
      <LimeButton type="button" onClick={() => reset()}>
        Try again
      </LimeButton>
    </main>
  );
}
