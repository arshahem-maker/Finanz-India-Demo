"use client";

import Link from "next/link";

import { Card } from "@/components/ui/card";
import { LESSONS } from "@/content/lessons";
import { useAppStore } from "@/lib/store/app-store";

/** Profile: name, progress and kiwis on this device, with a link to privacy controls. */
export function ProfileScreen() {
  const name = useAppStore((s) => s.answers.name);
  const kiwis = useAppStore((s) => s.kiwis);
  const hearts = useAppStore((s) => s.hearts);
  const progress = useAppStore((s) => s.progress);
  const completed = Object.keys(progress).filter((id) => progress[id]?.completed && LESSONS[id]).length;

  return (
    <div className="space-y-6 px-4 pb-8 pt-4">
      <header>
        <h1 className="text-forest-900 font-display text-3xl uppercase">{name ? `Hi, ${name}` : "Your profile"}</h1>
        <p className="text-forest-600 mt-1 text-sm">Your progress on this device.</p>
      </header>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Lessons" value={completed} />
        <Stat label="Kiwis" value={kiwis} />
        <Stat label="Hearts" value={hearts} />
      </div>

      <Card className="bg-white p-5">
        <Link href="/profile/privacy" className="text-forest-900 flex items-center justify-between font-semibold">
          <span>Privacy and your data</span>
          <span aria-hidden="true">→</span>
        </Link>
        <p className="text-forest-600 mt-1 text-sm">Download a copy of what we hold, or erase it.</p>
      </Card>

      <p className="text-forest-600 text-xs">
        Finanz India is an education app. We never charge learners, and hearts refill through practice.
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card className="bg-white p-4 text-center">
      <div className="text-forest-900 font-display text-2xl">{value}</div>
      <div className="text-forest-600 text-xs">{label}</div>
    </Card>
  );
}
