import { ThemeSync } from "@/components/shop/theme-sync";
import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Passion_One } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { PresenterShell } from "@/components/presenter/presenter-shell";
import { AnonSessionBoot } from "@/components/session/anon-session-boot";
import "./globals.css";

const passionOne = Passion_One({
  weight: ["400", "700", "900"],
  subsets: ["latin"],
  variable: "--font-passion-one",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Finanz India (prototype)",
  description: "A Finanz India case prototype. Education only. No investment advice.",
};

export const viewport: Viewport = {
  themeColor: "#17380e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${passionOne.variable} ${inter.variable} h-full`}>
      <body className="min-h-full">
        <AnonSessionBoot />
        {/* Suspense lets the presenter read the URL during prerender of dynamic routes (lesson player). */}
        <Suspense fallback={null}>
          <ThemeSync />
          <PresenterShell>{children}</PresenterShell>
        </Suspense>
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
