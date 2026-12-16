"use client";

import { usePathname } from "next/navigation";
import { PresenterShell } from "@/components/presenter/presenter-shell";
import { ThemeSync } from "@/components/shop/theme-sync";
import { AnonSessionBoot } from "./anon-session-boot";

export default function LearnerShell({ children }: { children: React.ReactNode }) {
  const section = usePathname().split("/")[1];
  const publicView = ["engine", "about", "preview"].includes(section);
  return (
    <>
      {!publicView && <AnonSessionBoot />}
      {!publicView && <ThemeSync />}
      <PresenterShell>{children}</PresenterShell>
    </>
  );
}
