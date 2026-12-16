"use client";

import { flushSync, sealSync, unsealSync } from "@/lib/store/sync";
import { flushLessonSync } from "@/lib/store/lesson-sync";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { FzButton } from "@/components/fz";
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
      const {
        answers,
        progress,
        kiwis,
        hearts,
        leads,
        onboardedAt,
        checklists,
        activities,
        pendingLessons,
        pending,
        activePath,
        savedSplit,
        streak,
        owned,
        theme,
        frame,
      } = state;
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
            leads,
            checklists,
            activities,
            pendingLessons,
            pending,
            activePath,
            savedSplit,
            streak,
            owned,
            theme,
            frame,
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
      }
      // The server has erased the data (or this is local demo mode). Clear this device before anything else can fail,
      // so no queued or cached copy survives a later sign-out error.
      state.resetAll();
      erased = true;
      if (!isLocalMode()) {
        try {
          await resetAnonymousSession();
        } catch (error) {
          // The data is gone. Only the browser session remains, so say that rather than report a failed erase.
          console.warn(
            "Sign-out after erase failed",
            error instanceof Error ? error.message : error,
          );
          setMessage(
            "Your data is erased. We could not sign this browser out. Close this window or clear the site's data to finish.",
          );
          return;
        }
      }
      router.replace("/start");
    } catch {
      // The request failed, so we cannot tell whether the server erased anything. Say that, and leave the device as it was.
      if (!erased) {
        setMessage("We could not confirm the erase. Please try again.");
      }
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
        <h1 className="text-ink text-[28px] leading-8.5 font-bold tracking-[-0.01em]">Your data</h1>
        <p className="text-forest-600 mt-1 text-sm">
          {isLocalMode()
            ? "Local demo mode: your data is kept on this device only."
            : "Your data is kept in the Finanz India service and linked to this browser."}
        </p>
      </header>

      <section className="rounded-card bg-surface shadow-soft p-5">
        <h2 className="text-ink text-[20px] font-bold">Download a copy</h2>
        <p className="text-forest-600 mt-1 text-sm">
          A JSON file with your answers, progress, leads and consents.
        </p>
        <FzButton onClick={exportData} className="mt-4 w-full">
          Download my data
        </FzButton>
      </section>

      <section className="rounded-card bg-surface shadow-soft p-5">
        <h2 className="text-ink text-[20px] font-bold">Erase everything</h2>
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
        <FzButton
          variant="secondary"
          onClick={erase}
          disabled={confirmText !== "DELETE" || busy}
          className="text-bad! mt-3 w-full"
        >
          {busy ? "Erasing..." : "Erase my data"}
        </FzButton>
      </section>

      {message && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {message}
        </p>
      )}
    </div>
  );
}
