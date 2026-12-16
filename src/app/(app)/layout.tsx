import { AppTopBar } from "@/components/app/app-chrome";
import { InstallPrompt } from "@/components/app/install-prompt";
import { OfflineBanner } from "@/components/app/offline-banner";
import { TabScroll } from "@/components/app/tab-scroll";
import { TabBar } from "@/components/fz";

/** Learner app chrome: top row, the five-tab bar (MASTER_PROMPT_V2 §8.9), and the offline banner. */
export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="bg-surface text-ink flex min-h-dvh flex-col pb-24">
      <OfflineBanner />
      <AppTopBar />
      <main className="flex-1">{children}</main>
      <TabScroll />
      <TabBar />
      <InstallPrompt />
    </div>
  );
}
