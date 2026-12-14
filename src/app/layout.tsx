import { BRAND } from "@/lib/brand-colors";
import { ThemeSync } from "@/components/shop/theme-sync";
import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Passion_One } from "next/font/google";
import { LazyToaster } from "@/components/ui/lazy-toaster";
import { PresenterShell } from "@/components/presenter/presenter-shell";
import { AnonSessionBoot } from "@/components/session/anon-session-boot";
import "./globals.css";

// Passion One has no U+20B9 (₹) glyph in any subset: never put ₹ in Passion One text (MASTER_PROMPT_V2 §6.1).
const passionOne = Passion_One({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-passion-one",
  display: "swap",
  // Not preloaded: only the display moments use it, so other routes do not download it first.
  preload: false,
});

// latin-ext carries the rupee sign (U+20B9), which the latin subset lacks.
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Finanz India (prototype)",
  description: "A Finanz India case prototype. Education only. No investment advice.",
};

export const viewport: Viewport = {
  themeColor: BRAND.forest,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${passionOne.variable} ${inter.variable} h-full`}>
      <body className="min-h-full">
        <AnonSessionBoot />
        {/* Suspense lets the presenter read the URL during prerender of dynamic routes (lesson player). */}
        <ThemeSync />
        <Suspense fallback={null}>
          <PresenterShell>{children}</PresenterShell>
        </Suspense>
        <LazyToaster position="top-center" />
      </body>
    </html>
  );
}
