"use client";

import { flushSync, sealSync, unsealSync } from "@/lib/store/sync";
import { flushLessonSync } from "@/lib/store/lesson-sync";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { isLocalMode } from "@/lib/lead-client";
import { useAppStore } from "@/lib/store/app-store";
import { resetAnonymousSession } from "@/lib/supabase/anonymous";

function downloadText(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/** Privacy centre: download your data, or erase it. Works in cloud and local demo mode. */
export function PrivacyScreen() {
  const router = useRouter();
  const state = useAppStore();
  const [message, setMessage] = useState<string | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);

  const exportData = async () => {
    setMessage(null);
    if (isLocalMode()) {
      const { answers, progress, kiwis, hearts, leads, onboardedAt, checklists, activities, pendingLessons, pending, activePath, savedSplit, streak, owned, theme, frame } = state;
      downloadText(
        "finanz-my-data.json",
        JSON.stringify(
          {
            mode: "local",
            exported_at: new Date().toISOString(),
            answers,
            onboardedAt,
            kiwis,
            hearts,
            progress,
            leads, checklists, activities, pendingLessons, pending, activePath, savedSplit, streak, owned, theme, frame,
          },
          null,
          2,
        ),
      );
      return;
    }
    const res = await fetch("/api/me/export", { cache: "no-store" });
    if (!res.ok) {
      setMessage("We could not prepare your download. Please try again.");
      return;
    }
    downloadText("finanz-my-data.json", await res.text());
  };

  const erase = async () => {
    setBusy(true);
    setMessage(null);
    sealSync();
    let erased = false;
    try {
      if (!isLocalMode()) {
        const res = await fetch("/api/me/delete", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ confirm: "DELETE" }),
        });
        if (res.status !== 204) {
          setMessage(
            "We could not erase your data. Nothing was deleted on this device. Please try again.",
          );
          return;
        }
        await resetAnonymousSession();
      }
      state.resetAll();
      erased = true;
      router.replace("/start");
    } catch {
      setMessage("We could not erase your data. Nothing was deleted on this device. Please try again.");
    } finally {
      unsealSync();
      if (!erased) {
        // The erase did not happen, so the queued work is still ours to send.
        void flushSync();
        void flushLessonSync();
      }
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 px-4 pt-4 pb-8">
      <header>
        <h1 className="text-forest-900 font-display text-3xl uppercase">Your data</h1>
        <p className="text-forest-600 mt-1 text-sm">
          {isLocalMode()
            ? "Local demo mode: your data is kept on this device only."
            : "Your data is kept in the Finanz India service and linked to this browser."}
        </p>
      </header>

      <Card className="bg-white p-5">
        <h2 className="text-forest-900 font-semibold">Download a copy</h2>
        <p className="text-forest-600 mt-1 text-sm">
          A JSON file with your answers, progress, leads and consents.
        </p>
        <Button
          onClick={exportData}
          className="text-forest-900 mt-4 w-full bg-lime-500 hover:bg-lime-400"
          size="lg"
        >
          Download my data
        </Button>
      </Card>

      <Card className="bg-white p-5">
        <h2 className="text-forest-900 font-semibold">Erase everything</h2>
        <p className="text-forest-600 mt-1 text-sm">
          This removes your profile, progress, leads and consent records. It cannot be undone. Type
          DELETE to confirm.
        </p>
        <label htmlFor="confirm-delete" className="sr-only">
          Type DELETE to confirm
        </label>
        <input
          id="confirm-delete"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          className="border-forest-200 mt-3 w-full rounded-lg border px-3 py-2 text-sm"
          autoComplete="off"
        />
        <Button
          onClick={erase}
          disabled={confirmText !== "DELETE" || busy}
          variant="outline"
          className="mt-3 w-full border-red-300 text-red-700 hover:bg-red-50"
          size="lg"
        >
          {busy ? "Erasing..." : "Erase my data"}
        </Button>
      </Card>

      {message && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {message}
        </p>
      )}
    </div>
  );
}
