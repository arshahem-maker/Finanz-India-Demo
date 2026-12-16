"use client";

import { BRAND } from "@/lib/brand-colors";
import { cancelOnboardingSync } from "@/lib/store/sync";
import { cancelLessonSync } from "@/lib/store/lesson-sync";
import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { StarField } from "@/components/presenter/star-field";
import { ArrowUpRight } from "lucide-react";
import { Wordmark } from "@/components/brand/wordmark";
import { currentStepIndex, JOURNEY_STEPS } from "@/lib/journey";
import { notesForStep } from "@/content/designer-notes";
import { useAppStore } from "@/lib/store/app-store";
import { cn } from "@/lib/utils";

export function PresenterShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  // ?capture=1 hides the presenter chrome. Read from the URL on the client; the server renders it off.
  const capture = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("capture") === "1",
    () => false,
  );
  const [qr, setQr] = useState<string | null>(null);
  const [mode, setMode] = useState<"checking" | "cloud" | "local">("checking");
  const [confirmReset, setConfirmReset] = useState(false);

  // The presenter panel is desktop-only and not shown on the full-width engine/about pages.
  const showPanel =
    !capture &&
    !pathname.startsWith("/engine") &&
    !pathname.startsWith("/about") &&
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 1024px)").matches;

  useEffect(() => {
    // The QR library is loaded only when the laptop panel is shown, so phones never download it.
    if (!showPanel) return;
    void import("qrcode")
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(new URL("/preview", window.location.origin).toString(), {
          margin: 1,
          width: 180,
          color: { dark: BRAND.forest, light: BRAND.white },
        }),
      )
      .then(setQr);
  }, [showPanel]);

  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((r) => r.json() as Promise<{ mode?: string }>)
      .then((j) => setMode(j.mode === "cloud" ? "cloud" : "local"))
      .catch(() => setMode("local"));
  }, []);

  // Keyboard: 1-7 jump to a step, E opens the engine console, R resets (with confirmation).
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      )
        return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const n = Number(event.key);
      if (n >= 1 && n <= 7) {
        router.push(JOURNEY_STEPS[n - 1].href);
      } else if (event.key.toLowerCase() === "e") {
        window.open("/engine", "_blank", "noopener");
      } else if (event.key.toLowerCase() === "r") {
        setConfirmReset(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  function resetDemo() {
    cancelOnboardingSync();
    cancelLessonSync();
    window.localStorage.removeItem("finanz-india-v1");
    useAppStore.getState().resetAll();
    setConfirmReset(false);
    router.push("/start");
  }

  const active = currentStepIndex(pathname);

  // Desktop-first pages are full width. They are not journey screens, so the phone frame would
  // only shrink them (MASTER_PROMPT §8.12, §8.13).
  if (pathname.startsWith("/engine") || pathname.startsWith("/about")) {
    return <div className="min-h-dvh">{children}</div>;
  }

  return (
    <div className={cn("relative min-h-dvh", capture && "bg-forest-900")}>
      {!capture ? <StarField base="bg-engine" className="hidden lg:block" /> : null}
      <div
        className={cn(
          "min-h-dvh lg:grid lg:items-center lg:gap-12 lg:px-10 lg:py-10",
          capture
            ? "lg:grid-cols-1 lg:justify-items-center"
            : "lg:grid-cols-[1fr_360px] lg:justify-items-stretch",
        )}
      >
        <div
          className={cn(
            "relative mx-auto w-full overflow-hidden bg-white",
            "lg:border-bezel lg:h-211 lg:w-97.5 lg:rounded-[52px] lg:border-12 lg:shadow-2xl",
            capture && "lg:mx-auto",
          )}
          data-testid="device-frame"
        >
          <div
            aria-hidden="true"
            className="bg-forest-900 absolute top-3 left-1/2 z-50 hidden h-7 w-28 -translate-x-1/2 rounded-full lg:block"
          />
          <div className="h-dvh w-full overflow-y-auto lg:h-full lg:pt-11">{children}</div>
        </div>

        {!capture ? (
          <aside className="relative hidden lg:block" aria-label="Presenter panel">
            <div className="rounded-card border-engine-line bg-engine-card space-y-5 border p-5 text-white">
              <Wordmark />
              <p className="text-xs font-semibold tracking-widest text-lime-300 uppercase">
                India · case prototype
              </p>
              <p className="text-lg leading-6">From first salary to first SIP, in 7 screens.</p>
              <Link
                href="/preview"
                className="text-forest-900 inline-block rounded-full bg-lime-500 px-4 py-2 text-sm font-semibold"
              >
                Start the two-minute preview
              </Link>

              {active >= 0 && (
                <section aria-label="Designer notes" className="mt-4 rounded-xl bg-white/5 p-3">
                  <h3 className="text-xs font-semibold tracking-wide text-lime-300 uppercase">
                    Designer notes
                  </h3>
                  <ul className="mt-2 space-y-2 text-xs text-white/80">
                    {notesForStep(JOURNEY_STEPS[active].step).map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </section>
              )}

              <ol className="space-y-1">
                {JOURNEY_STEPS.map((s, index) => {
                  const state =
                    active === -1
                      ? "upcoming"
                      : index < active
                        ? "done"
                        : index === active
                          ? "current"
                          : "upcoming";
                  return (
                    <li key={s.step}>
                      <Link
                        href={s.href}
                        className="flex items-center gap-3 rounded-xl px-2 py-2 text-sm hover:bg-white/10"
                        aria-current={state === "current" ? "step" : undefined}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-2.5 rounded-full",
                            state === "done" && "bg-lime-500",
                            state === "current" && "bg-lime-300 ring-4 ring-lime-500/30",
                            state === "upcoming" && "bg-white/25",
                          )}
                        />
                        <span className="text-white/60 tabular-nums">{s.step}</span>
                        <span className={state === "current" ? "font-semibold" : ""}>
                          {s.label}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>

              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="rounded-pill border border-white/20 px-3 py-1">
                  Data: {mode === "checking" ? "…" : mode === "cloud" ? "Cloud ✓" : "Local"}
                </span>
                <Link
                  href="/engine"
                  target="_blank"
                  className="rounded-pill border border-white/20 px-3 py-1 hover:bg-white/10"
                >
                  Open Engine console <ArrowUpRight aria-hidden className="inline size-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="rounded-pill border border-white/20 px-3 py-1 hover:bg-white/10"
                >
                  Reset demo
                </button>
              </div>

              {/* Keep the scroll range stable while the desktop QR chunk loads. */}
              <div data-testid="presenter-qr" className="flex min-h-24 items-center gap-4">
                {qr ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element -- generated data URL */}
                    <img
                      src={qr}
                      alt="QR code to open this prototype on a phone"
                      className="size-24 rounded-lg bg-white p-1"
                    />
                    <p className="text-sm text-white/70">Scan to open the preview on your phone.</p>
                  </>
                ) : null}
              </div>

              <Link
                href="/fidelity/board.html"
                target="_blank"
                prefetch={false}
                className="rounded-pill inline-block border border-white/20 px-3 py-1 text-sm hover:bg-white/10"
              >
                Fidelity board <ArrowUpRight aria-hidden className="inline size-3.5" />
              </Link>

              <p className="text-xs text-white/50">
                Prototype, not an official Finanz release. Keys: 1–7 jump, E engine, R reset.
              </p>
            </div>
          </aside>
        ) : null}
      </div>

      {confirmReset ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-title"
          className="bg-forest-900/70 fixed inset-0 z-60 grid place-items-center p-6"
        >
          <div className="rounded-card text-forest-700 w-full max-w-sm bg-white p-6">
            <h2 id="reset-title" className="text-2xl font-bold uppercase">
              Reset the demo?
            </h2>
            <p className="text-ink-500 mt-2 text-sm">
              This clears progress saved on this device and starts again at onboarding.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-pill border-forest-700 h-12 flex-1 border-2 font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={resetDemo}
                className="rounded-pill h-12 flex-1 bg-lime-500 font-semibold"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
