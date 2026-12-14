"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { ToasterProps } from "sonner";

import { Emoji } from "@/components/fz/emoji";
import { TOAST_EVENT, type ToastRequest } from "@/lib/toast";

// sonner is loaded on the first toast, never on the first page load.
const Toaster = lazy(() => import("@/components/ui/sonner").then((m) => ({ default: m.Toaster })));

type LazyToasterProps = { position?: ToasterProps["position"] };

/** Mounts the toast viewport the first time a toast is raised, then shows every queued toast. */
export function LazyToaster({ position }: LazyToasterProps) {
  const [active, setActive] = useState(false);
  const queue = useRef<ToastRequest[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const onToast = (event: Event) => {
      queue.current.push((event as CustomEvent<ToastRequest>).detail);
      setActive(true);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => window.removeEventListener(TOAST_EVENT, onToast);
  }, []);

  // Runs once the viewport has mounted, so no toast is raised before anything can show it.
  useEffect(() => {
    if (!ready) return;
    void import("sonner").then(({ toast }) => {
      for (const request of queue.current.splice(0)) {
        if (request.icon) {
          const { icon, message } = request;
          toast.custom(() => (
            <div className="rounded-pill bg-surface text-ink shadow-soft flex items-center gap-2.5 px-4 py-2.5 text-[15px] font-semibold">
              <Emoji name={icon} size={24} />
              {message}
            </div>
          ));
        } else {
          toast(request.message);
        }
      }
    });
  }, [ready]);

  if (!active) return null;
  return (
    <Suspense fallback={null}>
      <Toaster position={position} />
      <ViewportReady onReady={() => setReady(true)} />
    </Suspense>
  );
}

function ViewportReady({ onReady }: { onReady: () => void }) {
  useEffect(() => onReady(), [onReady]);
  return null;
}
