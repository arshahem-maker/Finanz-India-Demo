"use client";

import { useEffect, useState } from "react";

import { BottomSheet, FzButton } from "@/components/fz";
import { useAppStore } from "@/lib/store/app-store";

const SEEN_KEY = "finanz-install-seen";

// The browser's install event (Chromium-based Android browsers). It is not in the standard DOM types.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * Offers "Add to home screen" once, after the first completed lesson (MASTER_PROMPT_V2 §12.6). Only shown when
 * the browser offers an install. Dismissing it, or installing, stores that and never shows it again.
 */
export function InstallPrompt() {
  const progress = useAppStore((s) => s.progress);
  const completed = Object.values(progress).some((p) => p.completed);
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const seen = typeof window !== "undefined" && window.localStorage.getItem(SEEN_KEY) === "1";
  if (!event || !completed || seen || closed) return null;

  const later = () => {
    window.localStorage.setItem(SEEN_KEY, "1");
    setClosed(true);
  };
  const add = async () => {
    await event.prompt();
    await event.userChoice;
    later();
  };

  return (
    <BottomSheet open onClose={later} title="Add Finanz to your home screen">
      <p className="mb-5 text-[16px] leading-6 text-ink-2">Open your lessons in one tap, like an app. Nothing is downloaded beyond the app itself.</p>
      <div className="flex flex-col gap-3">
        <FzButton className="w-full" onClick={() => void add()}>
          Add
        </FzButton>
        <FzButton variant="secondary" className="w-full" onClick={later}>
          Later
        </FzButton>
      </div>
    </BottomSheet>
  );
}
