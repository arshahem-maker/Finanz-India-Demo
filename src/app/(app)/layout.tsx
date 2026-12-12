import { AppBottomNav, AppTopBar } from "@/components/app/app-chrome";

/** Learner app chrome: top pills and the bottom nav. Lesson and partner screens sit outside this group. */
export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="bg-surface-2 flex min-h-dvh flex-col pb-24">
      <AppTopBar />
      <main className="flex-1">{children}</main>
      <AppBottomNav />
    </div>
  );
}
