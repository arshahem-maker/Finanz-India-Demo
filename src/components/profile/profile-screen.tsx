"use client";

import { Emoji } from "@/components/fz";
import type { EmojiName } from "@/content/emoji-manifest";

import Link from "next/link";
import { useState } from "react";

import { Card } from "@/components/ui/card";
import { LESSONS } from "@/content/lessons";
import { PATH_TITLES, type Goal, type IncomeBand, type PathId, type Stage } from "@/content/personalization";
import { PATH_ORDER } from "@/lib/learning-journey";
import { badgesFor } from "@/lib/badges";
import { isLocalMode } from "@/lib/lead-client";
import { useAppStore } from "@/lib/store/app-store";
import { PaydayCard } from "@/components/home/payday-card";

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
const FRAME_CLASS: Record<string, string> = {
  none: "",
  gold: "rounded-2xl p-2 ring-4 ring-amber-400",
  leaf: "rounded-2xl p-2 ring-4 ring-green-700",
};

/** Profile: editable name, stage, goal and income (income is never shared), streak, and badges. */
export function ProfileScreen() {
  const answers = useAppStore((s) => s.answers);
  const setAnswer = useAppStore((s) => s.setAnswer);
  const activePath = useAppStore((s) => s.activePath);
  const setActivePath = useAppStore((s) => s.setActivePath);
  const kiwis = useAppStore((s) => s.kiwis);
  const hearts = useAppStore((s) => s.hearts);
  const progress = useAppStore((s) => s.progress);
  const frame = useAppStore((s) => s.frame);
  const streak = useAppStore((s) => s.streak);
  const soundOn = useAppStore((s) => s.soundOn) !== false;
  const hapticsOn = useAppStore((s) => s.hapticsOn) !== false;
  const setSoundOn = useAppStore((s) => s.setSoundOn);
  const setHapticsOn = useAppStore((s) => s.setHapticsOn);
  const savedSplit = useAppStore((s) => s.savedSplit);
  const [saved, setSaved] = useState<string | null>(null);
  const [name, setName] = useState(answers.name ?? "");

  const completedIds = new Set(
    Object.keys(progress).filter((id) => progress[id]?.completed && LESSONS[id]),
  );
  const badges = badgesFor({
    completedLessonIds: completedIds,
    streakBest: streak.best,
    savedSplit: savedSplit !== null,
  });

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
      <header className={FRAME_CLASS[frame]}>
        <h1 className="text-forest-900 text-3xl font-bold uppercase">
          {answers.name ? `Hi, ${answers.name}` : "Your profile"}
        </h1>
      </header>

      <div className="grid grid-cols-4 gap-2">
        <Stat icon="fire" label="Streak" value={streak.count} />
        <Stat icon="trophy" label="Best" value={streak.best} />
        <Stat icon="kiwi" label="Kiwis" value={kiwis.toLocaleString("en-IN")} />
        <Stat icon="green-heart" label="Hearts" value={hearts} />
      </div>

      <section aria-labelledby="settings" className="rounded-card bg-surface p-5 shadow-soft">
        <h2 id="settings" className="text-[20px] font-bold text-ink">Settings</h2>
        <div className="mt-2 divide-y divide-line">
          <SettingSwitch label="Sound effects" on={soundOn} onChange={setSoundOn} />
          <SettingSwitch label="Haptics" on={hapticsOn} onChange={setHapticsOn} />
        </div>
      </section>

      <PaydayCard payday={answers.payday} />

      <Link href="/shop" className="flex items-center justify-between rounded-[16px] bg-white p-4 font-semibold text-forest-900">
        Kiwi shop
        <span aria-hidden>→</span>
      </Link>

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
          label="Current path"
          value={activePath ?? ""}
          options={[["", "Same as my goal"], ...PATH_ORDER.map((id): [string, string] => [id, PATH_TITLES[id]])]}
          onChange={(v) => setActivePath(v ? (v as PathId) : null)}
        />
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

/** A profile stat tile (MASTER_PROMPT_V2 §9.13): a 3D emoji, the number and its label. */
function Stat({ icon, label, value }: { icon: EmojiName; label: string; value: string | number }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-[16px] border-[1.5px] border-line bg-surface p-3 text-center">
      <Emoji name={icon} size={28} />
      <div className="text-[18px] font-bold tabular-nums text-ink">{value}</div>
      <div className="text-[12px] text-ink-3">{label}</div>
    </div>
  );
}

/** A labelled on/off switch (MASTER_PROMPT_V2 §9.13). Lime when on. */
function SettingSwitch({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-3">
      <span className="text-[16px] text-ink">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`relative h-8 w-14 rounded-pill transition-colors ${on ? "bg-lime" : "bg-line"}`}
      >
        <span className={`absolute top-1 size-6 rounded-full bg-surface shadow-bubble transition-transform ${on ? "translate-x-7" : "translate-x-1"}`} />
      </button>
    </div>
  );
}
