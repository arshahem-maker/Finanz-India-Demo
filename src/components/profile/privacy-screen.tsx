"use client";

import { flushSync, sealSync, unsealSync } from "@/lib/store/sync";
import { flushLessonSync } from "@/lib/store/lesson-sync";
import { useHydrated } from "@/lib/store/use-hydrated";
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

/**
 * Work still on this device: waiting to be saved, not yet linked to an account, or rejected by the service.
 * Nothing here is sent again automatically once the service has rejected it.
 */
export function WaitingOnDevice() {
  const pendingLessons = useAppStore((s) => s.pendingLessons);
  const pending = useAppStore((s) => s.pending);
  const discardRejectedWork = useAppStore((s) => s.discardRejectedWork);

  const waiting =
    pendingLessons.filter((item) => !item.quarantine).length +
    pending.filter((action) => !action.quarantine).length;
  const rejected =
    pendingLessons.filter((item) => item.quarantine).length +
    pending.filter((action) => action.quarantine).length;
  const unlinked =
    pendingLessons.filter((item) => item.userId === null && !item.quarantine).length +
    pending.filter((action) => !action.ownerId && !action.quarantine).length;

  return (
    <section className="rounded-card bg-surface shadow-soft p-5">
      <h2 className="text-ink text-[20px] font-bold">Waiting on this device</h2>
      {waiting + rejected === 0 ? (
        <p className="text-forest-600 mt-1 text-sm">Nothing is waiting on this device.</p>
      ) : (
        <div className="text-forest-600 mt-1 space-y-2 text-sm">
          {waiting > 0 ? (
            <p>
              {waiting} {waiting === 1 ? "action is" : "actions are"} waiting to be saved. They stay
              on this device until the service accepts them.
            </p>
          ) : null}
          {unlinked > 0 ? (
            <p>
              {unlinked} of them {unlinked === 1 ? "was" : "were"} started before this browser had
              an account. They stay here and are never sent to a different account.
            </p>
          ) : null}
          {rejected > 0 ? (
            <>
              <p>
                {rejected} {rejected === 1 ? "action was" : "actions were"} rejected by the service,
                so {rejected === 1 ? "it" : "they"} cannot be saved as{" "}
                {rejected === 1 ? "it is" : "they are"}. They stay on this device and are not sent
                again.
              </p>
              <FzButton onClick={discardRejectedWork} className="mt-2 w-full">
                Discard rejected work
              </FzButton>
              <p>Discarding removes that work from this device for good.</p>
            </>
          ) : null}
        </div>
      )}
    </section>
  );
}

/** Privacy centre: download your data, or erase it. Works in cloud and local demo mode. */
export function PrivacyScreen() {
  const hydrated = useHydrated();
  const router = useRouter();
  const state = useAppStore();
  const [message, setMessage] = useState<string | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);

  const forcedLocal = process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE === "true";
  const fallback = !forcedLocal && state.mode === "local";
  const exportData = async () => {
    setBusy(true);
    setMessage(null);
    try {
      // Only learner fields, never cookies, access tokens or client configuration.
      const {
        answers,
        progress,
        lessonDrafts,
        radarChoice,
        kiwis,
        hearts,
        heartsRefillAt,
        leads,
        onboardedAt,
        isAdult,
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
        soundOn,
        hapticsOn,
      } = useAppStore.getState();
      const device = {
        answers,
        progress,
        lessonDrafts,
        radarChoice,
        kiwis,
        hearts,
        heartsRefillAt,
        leads,
        onboardedAt,
        isAdult,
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
        soundOn,
        hapticsOn,
      };
      let service: unknown = null;
      if (!isLocalMode()) {
        const res = await fetch("/api/me/export", { cache: "no-store" });
        if (!res.ok) throw new Error("Export unavailable");
        service = await res.json();
      }
      downloadText(
        "finanz-my-data.json",
        JSON.stringify(
          {
            exported_at: new Date().toISOString(),
            scope: service ? "device_and_service" : "device_only",
            device,
            service,
          },
          null,
          2,
        ),
      );
    } catch {
      setMessage("We could not prepare your download. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const erase = async () => {
    setBusy(true);
    setMessage(null);
    const eraseService = !forcedLocal;
    sealSync();
    let erased = false;
    try {
      if (eraseService) {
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
      if (eraseService) {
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
          {forcedLocal
            ? "Local demo mode: this demo saves progress on this device."
            : fallback
              ? "Only the device copy is available. Previously synced records may still exist. Reconnect before deleting service data."
              : "Your data is kept in the Finanz India service and linked to this browser."}
        </p>
      </header>

      <section className="rounded-card bg-surface shadow-soft p-5">
        <h2 className="text-ink text-[20px] font-bold">Download a copy</h2>
        <p className="text-forest-600 mt-1 text-sm">
          {isLocalMode()
            ? "Download only the records saved in this browser."
            : "Download a JSON file with separate browser and service records, including unfinished work."}
        </p>
        <FzButton disabled={!hydrated || busy} onClick={exportData} className="mt-4 w-full">
          Download my data
        </FzButton>
      </section>

      <WaitingOnDevice />

      <section className="rounded-card bg-surface shadow-soft p-5">
        <h2 className="text-ink text-[20px] font-bold">
          {forcedLocal ? "Clear this device" : "Erase everything"}
        </h2>
        <p className="text-forest-600 mt-1 text-sm">
          {forcedLocal
            ? "This clears the demo records in this browser only."
            : "This removes your profile, progress, leads and consent records from the service, then clears this browser. If the service cannot confirm deletion, the browser copy stays here."}{" "}
          It cannot be undone. Type DELETE to confirm.
        </p>
        <label htmlFor="confirm-delete" className="sr-only">
          Type DELETE to confirm
        </label>
        <input
          id="confirm-delete"
          disabled={!hydrated || busy}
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
          {busy ? "Please wait..." : "Erase my data"}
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
