// Daily series for the /engine console. Days are IST calendar days. Counts under five show as "<5" (value -1),
// the same k-anonymity floor the cloud function uses.
export interface DailyPoint {
  day: string; // yyyy-mm-dd (IST)
  leads: number; // -1 means under the floor
  activated: number; // -1 means under the floor
}

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

/** IST calendar day (yyyy-mm-dd) of an instant. */
export function istDay(instant: Date): string {
  return new Date(instant.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

function mask(n: number): number {
  return n >= 1 && n <= 4 ? -1 : n;
}

/** One point per IST day for the last `days` days, oldest first, built from device leads. */
export function dailyFromLeads(
  leads: { createdAt: string; status: string }[],
  days: number,
  now: Date,
): DailyPoint[] {
  const count = Math.max(1, Math.min(90, Math.trunc(days)));
  const keys: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    keys.push(istDay(new Date(now.getTime() - i * 86_400_000)));
  }
  const byDay = new Map<string, { leads: number; activated: number }>();
  for (const key of keys) byDay.set(key, { leads: 0, activated: 0 });
  for (const lead of leads) {
    const created = new Date(lead.createdAt);
    if (Number.isNaN(created.getTime())) continue;
    const bucket = byDay.get(istDay(created));
    if (!bucket) continue;
    bucket.leads += 1;
    if (lead.status === "activated") bucket.activated += 1;
  }
  return keys.map((day) => {
    const b = byDay.get(day) ?? { leads: 0, activated: 0 };
    return { day, leads: mask(b.leads), activated: mask(b.activated) };
  });
}
