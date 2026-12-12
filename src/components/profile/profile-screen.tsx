"use client";

import Link from "next/link";
import { useState } from "react";

import { Card } from "@/components/ui/card";
import { LESSONS } from "@/content/lessons";
import type { Goal, IncomeBand, Stage } from "@/content/personalization";
import { badgesFor } from "@/lib/badges";
import { isLocalMode } from "@/lib/lead-client";
import { useAppStore } from "@/lib/store/app-store";

const STAGES: [Stage, string][] = [
  ["student", "Student"],
  ["first_job", "First job"],
  ["experienced", "Experienced"],
  ["self_employed", "Self-employed"],
];
const GOALS: [Goal, string][] = [
  ["first_sip", "Start a first SIP"],
  ["emergency_fund", "Build an emergency fund"],
  ["credit_score", "Understand my credit score"],
  ["payday_gap", "Stretch my payday"],
  ["salary_slip", "Read my salary slip"],
];
const INCOMES: [IncomeBand, string][] = [
  ["lt_25k", "Under ₹25,000 a month"],
  ["25k_50k", "₹25,000 to ₹50,000"],
  ["50k_1l", "₹50,000 to ₹1 lakh"],
  ["gt_1l", "Over ₹1 lakh"],
  ["undisclosed", "Prefer not to say"],
];

/** Profile: editable name, stage, goal and income (income is never shared), streak, and badges. */
export function ProfileScreen() {
  const answers = useAppStore((s) => s.answers);
  const setAnswer = useAppStore((s) => s.setAnswer);
  const kiwis = useAppStore((s) => s.kiwis);
  const hearts = useAppStore((s) => s.hearts);
  const progress = useAppStore((s) => s.progress);
  const streak = useAppStore((s) => s.streak);
  const savedSplit = useAppStore((s) => s.savedSplit);
  const [saved, setSaved] = useState<string | null>(null);
  const [shopMsg, setShopMsg] = useState<string | null>(null);
  const buyStreakFreezeLocal = useAppStore((s) => s.buyStreakFreeze);
  const applyShopStats = useAppStore((s) => s.applyShopStats);
  const [name, setName] = useState(answers.name ?? "");

  const completedIds = new Set(
    Object.keys(progress).filter((id) => progress[id]?.completed && LESSONS[id]),
  );
  const badges = badgesFor({
    completedLessonIds: completedIds,
    streakBest: streak.best,
    savedSplit: savedSplit !== null,
  });

  const buyFreeze = async () => {
    if (isLocalMode()) {
      setShopMsg(
        buyStreakFreezeLocal() ? "Streak freeze added." : "You need 100 kiwis for a streak freeze.",
      );
      return;
    }
    const res = await fetch("/api/shop/streak-freeze", { method: "POST" });
    if (res.ok) {
      const body = (await res.json()) as { stats: { kiwis: number; streak: typeof streak } };
      applyShopStats(body.stats);
      setShopMsg("Streak freeze added.");
    } else {
      setShopMsg(
        res.status === 402
          ? "You need 100 kiwis for a streak freeze."
          : "Could not buy yet. Try again.",
      );
    }
  };

  const save = async (patch: {
    name?: string | null;
    stage?: Stage;
    goal?: Goal;
    incomeBand?: IncomeBand;
  }) => {
    setAnswer({
      ...(patch.name !== undefined ? { name: patch.name ?? undefined } : {}),
      ...(patch.stage ? { stage: patch.stage } : {}),
      ...(patch.goal ? { goal: patch.goal } : {}),
      ...(patch.incomeBand ? { incomeBand: patch.incomeBand } : {}),
    });
    if (isLocalMode()) {
      setSaved("Saved on this device.");
      return;
    }
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(patch),
    });
    setSaved(res.ok ? "Saved." : "Could not save yet. Your change is kept on this device.");
  };

  return (
    <div className="space-y-6 px-4 pt-4 pb-8">
      <header>
        <h1 className="text-forest-900 font-display text-3xl uppercase">
          {answers.name ? `Hi, ${answers.name}` : "Your profile"}
        </h1>
      </header>

      <div className="grid grid-cols-4 gap-2">
        <Stat label="Streak" value={streak.count} />
        <Stat label="Best" value={streak.best} />
        <Stat label="Kiwis" value={kiwis} />
        <Stat label="Hearts" value={hearts} />
      </div>

      <Card className="space-y-3 bg-white p-5">
        <h2 className="text-forest-900 font-semibold">Kiwi shop</h2>
        <p className="text-forest-700 text-sm">
          Kiwis are cosmetic. A streak freeze keeps your streak through one missed day. You hold{" "}
          {streak.freezes}.
        </p>
        <button
          type="button"
          onClick={() => void buyFreeze()}
          disabled={kiwis < 100}
          className="border-forest-900 text-forest-900 w-full rounded-2xl border-2 bg-white px-4 py-3 font-semibold disabled:opacity-50"
        >
          Streak freeze · 100 kiwis
        </button>
        {shopMsg ? (
          <p role="status" className="text-forest-700 text-sm">
            {shopMsg}
          </p>
        ) : null}
      </Card>

      <Card className="space-y-4 bg-white p-5">
        <h2 className="text-forest-900 font-semibold">About you</h2>
        <label className="block text-sm">
          <span className="text-forest-800 font-semibold">Name</span>
          <input
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => save({ name: name.trim() || null })}
            className="border-forest-200 mt-1 w-full rounded-lg border px-3 py-2"
          />
        </label>
        <Select
          label="Stage"
          value={answers.stage}
          options={STAGES}
          onChange={(v) => save({ stage: v as Stage })}
        />
        <Select
          label="Goal"
          value={answers.goal}
          options={GOALS}
          onChange={(v) => save({ goal: v as Goal })}
        />
        <Select
          label="Income band"
          value={answers.incomeBand}
          options={INCOMES}
          onChange={(v) => save({ incomeBand: v as IncomeBand })}
        />
        <p className="text-forest-600 text-xs">
          Your income band personalises lessons. It is never shared with a partner.
        </p>
        {saved && (
          <p role="status" className="text-forest-700 text-sm">
            {saved}
          </p>
        )}
      </Card>

      <Card className="bg-white p-5">
        <h2 className="text-forest-900 font-semibold">Badges</h2>
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {badges.map((b) => (
            <li
              key={b.id}
              className={`rounded-lg p-3 text-center text-sm ${b.earned ? "text-forest-900 bg-lime-100" : "bg-forest-50 text-forest-400"}`}
            >
              {b.label}
              <span className="sr-only">{b.earned ? " (earned)" : " (not yet)"}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="bg-white p-5">
        <Link
          href="/profile/privacy"
          className="text-forest-900 flex items-center justify-between font-semibold"
        >
          <span>Privacy and your data</span>
          <span aria-hidden="true">→</span>
        </Link>
        <p className="text-forest-600 mt-1 text-sm">
          Download a copy of what we hold, or erase it.
        </p>
      </Card>
    </div>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string | undefined;
  options: [string, string][];
  onChange: (v: string) => void;
}) {
  const id = `profile-${label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <div>
      <label htmlFor={id} className="text-forest-800 block text-sm font-semibold">
        {label}
      </label>
      <select
        id={id}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="border-forest-200 mt-1 w-full rounded-lg border bg-white px-3 py-2"
      >
        <option value="" disabled>
          Choose
        </option>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card className="bg-white p-3 text-center">
      <div className="text-forest-900 font-display text-xl">{value}</div>
      <div className="text-forest-600 text-xs">{label}</div>
    </Card>
  );
}
