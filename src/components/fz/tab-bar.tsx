"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { BookOpen, House, ShoppingBag, Sparkles, TrendingUp, type LucideIcon } from "lucide-react";

const TABS: { href: string; label: string; icon: LucideIcon; centre?: boolean }[] = [
  { href: "/home", label: "Home", icon: House },
  { href: "/academy", label: "Academy", icon: BookOpen },
  { href: "/ai", label: "Finanz AI", icon: Sparkles, centre: true },
  { href: "/news", label: "News", icon: TrendingUp },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
];

// Routes where the tab bar hides (§8.9): lessons, stories, onboarding, offers and partner flows.
const HIDDEN_PREFIXES = ["/lesson", "/story", "/start", "/offer", "/handoff", "/partner", "/done"];

// Five icon-only tabs. The active tab is a lime circle that slides between tabs; the centre button is the AI entry.
export function TabBar() {
  const pathname = usePathname();
  if (HIDDEN_PREFIXES.some((p) => pathname.startsWith(p))) return null;

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 bg-surface pb-[env(safe-area-inset-bottom)] shadow-tab"
    >
      <ul className="mx-auto grid h-16 max-w-[430px] grid-cols-5 items-center">
        {TABS.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          const Icon = tab.icon;
          if (tab.centre) {
            return (
              <li key={tab.href} className="flex justify-center">
                <Link
                  href={tab.href}
                  aria-label={tab.label}
                  aria-current={active ? "page" : undefined}
                  className="-mt-2.5 grid size-[60px] place-items-center rounded-full border-4 border-surface bg-grass-dark text-surface transition-transform active:scale-[0.94]"
                >
                  <Icon className="size-7" strokeWidth={1.75} aria-hidden />
                </Link>
              </li>
            );
          }
          return (
            <li key={tab.href} className="flex justify-center">
              <Link
                href={tab.href}
                aria-label={tab.label}
                aria-current={active ? "page" : undefined}
                className="relative grid size-12 place-items-center rounded-full text-forest"
              >
                {active ? (
                  <motion.span
                    layoutId="tab-active"
                    className="absolute inset-0 rounded-full bg-lime"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                  />
                ) : null}
                <Icon className="relative size-[26px]" strokeWidth={1.75} aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
