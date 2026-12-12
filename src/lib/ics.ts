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
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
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
