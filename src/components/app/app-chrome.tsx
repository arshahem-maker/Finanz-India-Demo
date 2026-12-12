"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { BookOpen, Home, MessageCircle, UserRound, Wrench } from "lucide-react";

import { StatPill } from "@/components/brand/stat-pill";
import { useAppStore } from "@/lib/store/app-store";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/learn", label: "Learn", icon: BookOpen },
  { href: "/tools", label: "Tools", icon: Wrench },
  { href: "/ask", label: "Ask", icon: MessageCircle },
  { href: "/profile", label: "Profile", icon: UserRound },
] as const;

/** Top pills: hearts and kiwis, from the store. The server reconciles both after each sync. */
export function AppTopBar() {
  const hearts = useAppStore((s) => s.hearts);
  const kiwis = useAppStore((s) => s.kiwis);
  return (
    <header className="bg-surface-2/90 sticky top-0 z-30 flex items-center justify-end gap-2 px-4 pt-4 pb-3 backdrop-blur">
      <StatPill
        icon="💚"
        value={hearts}
        label="hearts left"
        className="border-forest-700/15 text-forest-700"
      />
      <StatPill
        icon="🥝"
        value={kiwis}
        label="kiwis"
        className="border-forest-700/15 text-forest-700"
      />
    </header>
  );
}

/** Bottom nav with five items. The active pill slides between them via a shared layout animation. */
export function AppBottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="border-forest-700/10 fixed inset-x-0 bottom-0 z-40 border-t bg-white/80 px-2 pt-2 pb-[max(env(safe-area-inset-bottom),0.75rem)] backdrop-blur-xl lg:absolute"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-between">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-pill relative flex min-h-11 flex-col items-center justify-center gap-0.5 py-1 text-xs font-semibold",
                  active ? "text-forest-700" : "text-ink-500",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="nav-pill"
                    className="rounded-pill absolute inset-x-1 inset-y-0 -z-10 bg-lime-500"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                ) : null}
                <Icon aria-hidden="true" className="size-5" />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
