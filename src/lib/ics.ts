// Calendar files (MASTER_PROMPT §5.3). Builds a monthly recurring event on a chosen day of the month.
// Times are floating local dates, so the reminder stays on the same day in IST.

export interface MonthlyEventInput {
  title: string;
  dayOfMonth: number; // 1-28, so every month has the day
  description: string;
  uid: string; // stable id, for example "finanz-sip-day"
  dtstamp: Date;
}

/** RFC 5545 escaping for text fields. */
export function icsEscape(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

export function buildMonthlyIcs({ title, dayOfMonth, description, uid, dtstamp }: MonthlyEventInput): string {
  if (!Number.isInteger(dayOfMonth) || dayOfMonth < 1 || dayOfMonth > 28) {
    throw new RangeError("dayOfMonth must be a whole number from 1 to 28");
  }
  const stamp = dtstamp.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  // First occurrence: this month's day if still ahead, else next month's. Fixed for the tool's purpose.
  const start = new Date(dtstamp.getTime());
  start.setUTCDate(dayOfMonth);
  start.setUTCHours(3, 30, 0, 0); // 09:00 IST
  if (start.getTime() < dtstamp.getTime()) start.setUTCMonth(start.getUTCMonth() + 1);
  const dtstart = start.toISOString().slice(0, 10).replace(/-/g, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Finanz India//Prototype//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${icsEscape(uid)}@finanz-india.local`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Asia/Kolkata:${dtstart}T090000`,
    "DURATION:PT15M",
    `RRULE:FREQ=MONTHLY;BYMONTHDAY=${dayOfMonth}`,
    `SUMMARY:${icsEscape(title)}`,
    `DESCRIPTION:${icsEscape(description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

/** One optional, neutral reminder. Days 29–31 clamp to the last day of shorter months. */
export function buildPaydayReviewIcs(dayOfMonth: number, now: Date, uid: string): string {
  if (!Number.isInteger(dayOfMonth) || dayOfMonth < 1 || dayOfMonth > 31 || !Number.isFinite(now.getTime())) throw new RangeError("Choose a day from 1 to 31");
  const ist = new Date(now.getTime() + 330 * 60_000);
  let year = ist.getUTCFullYear(), month = ist.getUTCMonth();
  const dateFor = () => Math.min(dayOfMonth, new Date(Date.UTC(year, month + 1, 0)).getUTCDate());
  let start = new Date(Date.UTC(year, month, dateFor(), 3, 30));
  if (start.getTime() <= now.getTime()) {
    month += 1;
    if (month === 12) { month = 0; year += 1; }
    start = new Date(Date.UTC(year, month, dateFor(), 3, 30));
  }
  const format = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Finanz India//Prototype//EN", "BEGIN:VEVENT",
    `UID:${icsEscape(uid)}@finanz-india.local`, `DTSTAMP:${format(now)}`, `DTSTART:${format(start)}`,
    "DURATION:PT15M", "SUMMARY:Review my monthly plan", "DESCRIPTION:Take a moment to review your plan.",
    "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
}
