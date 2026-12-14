"use client";

import { useState } from "react";
import Link from "next/link";

import { daysUntilPayday } from "@/lib/ist";
import { buildPaydayReviewIcs } from "@/lib/ics";
import { useAppStore } from "@/lib/store/app-store";

/** Payday setting and the salary-day link. Lives in Profile and onboarding (MASTER_PROMPT_V2 §9.2, §9.13). */
export function PaydayCard({ payday }: { payday?: number }) {
  const setPayday = useAppStore((s) => s.setPayday);
  const [draft, setDraft] = useState("");

  if (!payday) {
    return (
      <section className="rounded-card bg-white p-5 shadow-soft">
        <h2 className="text-[20px] font-bold text-ink">Set your payday</h2>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const n = Number(draft);
            if (Number.isInteger(n) && n >= 1 && n <= 31) setPayday(n);
          }}
        >
          <label className="sr-only" htmlFor="payday">
            Salary day of the month
          </label>
          <input
            id="payday"
            inputMode="numeric"
            value={draft}
            onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 2))}
            placeholder="Day 1–31"
            className="h-11 flex-1 rounded-pill border border-line px-4"
          />
          <button type="submit" className="h-11 rounded-pill bg-forest px-5 font-semibold text-surface">
            Save
          </button>
        </form>
      </section>
    );
  }

  const days = daysUntilPayday(payday);
  function downloadReminder() {
    if (!payday) return;
    const file = buildPaydayReviewIcs(payday, new Date(), crypto.randomUUID());
    const url = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "finanz-review.ics";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="rounded-card bg-white p-5 shadow-soft">
      <h2 className="text-[20px] font-bold text-ink">
        {days === 0 ? "Payday is today" : `Payday in ${days} day${days === 1 ? "" : "s"}`}
      </h2>
      <p className="mt-1 text-[15px] text-ink-3">Plan it in 60 seconds.</p>
      <Link href="/academy/practice/splitter?review=1" className="mt-2 inline-block font-semibold text-grass underline underline-offset-4">
        Open the salary-day splitter →
      </Link>
      {process.env.NEXT_PUBLIC_PAYDAY_REMINDER_ENABLED === "true" ? (
        <div className="mt-3">
          <button type="button" className="text-sm font-semibold text-grass underline" onClick={downloadReminder}>
            Download a one-time review reminder
          </button>
          <p className="mt-1 text-xs text-ink-3">Your calendar app manages reminders. Days 29–31 use the last day in shorter months.</p>
        </div>
      ) : null}
    </section>
  );
}
