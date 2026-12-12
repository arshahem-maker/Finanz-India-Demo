// IST (Asia/Kolkata) calendar helpers. Streaks and payday maths use IST days, never the device zone.

export interface IstDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export function istDate(now: Date = new Date()): IstDate {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

/** Stable key such as "2026-12-12", for storing per-day values. */
export function istDayKey(now: Date = new Date()): string {
  const { year, month, day } = istDate(now);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function toUtcDay(d: IstDate): number {
  return Date.UTC(d.year, d.month - 1, d.day) / 86_400_000;
}

/**
 * Whole days from `today` until the next salary day (1-31). A payday of today counts as 0.
 * Days beyond a month's end clamp to the last day (a payday of 31 falls on the 30th in April).
 */
export function daysUntilPayday(payday: number, today: IstDate = istDate()): number {
  const thisMonthDay = Math.min(payday, daysInMonth(today.year, today.month));
  let target: IstDate = { year: today.year, month: today.month, day: thisMonthDay };
  if (toUtcDay(target) < toUtcDay(today)) {
    const nextMonth = today.month === 12 ? 1 : today.month + 1;
    const nextYear = today.month === 12 ? today.year + 1 : today.year;
    target = {
      year: nextYear,
      month: nextMonth,
      day: Math.min(payday, daysInMonth(nextYear, nextMonth)),
    };
  }
  return toUtcDay(target) - toUtcDay(today);
}

/** Greeting by IST hour, as used on Home. */
export function greetingForIst(now: Date = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hour12: false,
    }).format(now),
  );
  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  return "Evening";
}
