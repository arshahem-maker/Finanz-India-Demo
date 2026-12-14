// Kiwi Party helpers (MASTER_PROMPT_V2 §9.9): the weekly window ends Sunday 23:59 IST, and the leaderboard is
// demo data with fictional first names, never ranked against real users.

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

/** The first Sunday 23:59:59 IST at or after `now`, as a UTC instant. */
export function partyEndIst(now: Date): Date {
  // Shift into IST, then read the calendar fields as if they were UTC.
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  const day = ist.getUTCDay(); // 0 = Sunday
  const daysAhead = (7 - day) % 7;
  const end = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + daysAhead, 23, 59, 59);
  const endUtc = new Date(end - IST_OFFSET_MS);
  // On a Sunday after 23:59:59 IST, the window for this week has closed: use next Sunday.
  return endUtc.getTime() >= now.getTime() ? endUtc : new Date(endUtc.getTime() + 7 * 24 * 60 * 60 * 1000);
}

/** Whole seconds left until the window ends, never negative. */
export function secondsUntil(end: Date, now: Date): number {
  return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
}

// Fictional first names for the demo leaderboard (decision D8 and §9.9).
const DEMO_PLAYERS: { name: string; kiwis: number }[] = [
  { name: "Aarav", kiwis: 940 },
  { name: "Diya", kiwis: 880 },
  { name: "Kabir", kiwis: 760 },
  { name: "Meera", kiwis: 710 },
  { name: "Rohan", kiwis: 640 },
  { name: "Ananya", kiwis: 585 },
  { name: "Vihaan", kiwis: 520 },
  { name: "Ishita", kiwis: 455 },
  { name: "Arjun", kiwis: 390 },
  { name: "Saanvi", kiwis: 310 },
];

/**
 * Ten rows: the demo players plus the learner, ranked by kiwis. Ties put the learner after demo players.
 * The learner always appears: when they rank below the tenth place, the list shows nine demo players and them.
 */
export function leaderboard(userKiwis: number, userName = "You") {
  const ranked = [...DEMO_PLAYERS.map((p) => ({ ...p, isYou: false })), { name: userName, kiwis: userKiwis, isYou: true }]
    .sort((a, b) => b.kiwis - a.kiwis || Number(a.isYou) - Number(b.isYou))
    .map((row, i) => ({ ...row, rank: i + 1 }));
  const you = ranked.find((r) => r.isYou);
  const top = ranked.slice(0, 10);
  if (!you || you.rank <= 10) return top;
  return [...ranked.slice(0, 9), you];
}
