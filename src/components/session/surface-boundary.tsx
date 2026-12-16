"use client";

import { usePathname } from "next/navigation";
import { PresenterShell } from "@/components/presenter/presenter-shell";
import { ThemeSync } from "@/components/shop/theme-sync";
import { AnonSessionBoot } from "./anon-session-boot";

/** Lab fixtures cannot mount the learner session, account theme or presenter reset shortcut. */
export function SurfaceBoundary({ children }: { children: React.ReactNode }) {
  const section = usePathname().split("/")[1];
  if (section === "lab") return children;
  const publicView = ["engine", "about", "preview"].includes(section);
  return (
    <>
      {!publicView && <AnonSessionBoot />}
      {!publicView && <ThemeSync />}
      <PresenterShell>{children}</PresenterShell>
    </>
  );
}
