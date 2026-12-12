import { AppBottomNav, AppTopBar } from "@/components/app/app-chrome";
import { OfflineBanner } from "@/components/app/offline-banner";

/** Learner app chrome: top pills, the bottom nav, and the offline banner. */
export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="bg-surface-2 flex min-h-dvh flex-col pb-24">
      <OfflineBanner />
      <AppTopBar />
      <main className="flex-1">{children}</main>
      <AppBottomNav />
    </div>
  );
}
