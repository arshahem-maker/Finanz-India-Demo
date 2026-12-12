// Per-visitor caps on the write routes (MASTER_PROMPT §9 Phase 9). Counted from the database, so they hold
// across serverless instances. A capped request gets 429 with a plain message; nothing is written.
import { istDayKey } from "@/lib/ist";

export const LIMITS = {
  /** Leads a visitor can open in one IST day. A journey needs one; ten is generous for demos. */
  leadsPerDay: 10,
  /** Consent records a visitor can write in total. Consents are append-only, so this caps growth. */
  consentsTotal: 100,
} as const;

/** Start of the current IST day, as an ISO timestamp with the IST offset. */
export function istDayStartIso(now: Date = new Date()): string {
  return `${istDayKey(now)}T00:00:00+05:30`;
}
