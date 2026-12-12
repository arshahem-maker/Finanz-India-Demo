// Live reference rate from the European Central Bank's published daily file (no key, no login).
// The file lists the euro against each currency as units of currency per one euro. We only read INR.
export const ECB_DAILY_URL = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml";

export interface FxRate {
  inrPerEur: number;
  date: string; // ECB reference date, yyyy-mm-dd
  source: "ECB reference rate";
}

/** Reads the INR rate and its date from the ECB XML. Returns null when either is missing or not a positive number. */
export function parseEcbInrRate(xml: string): FxRate | null {
  const date = /<Cube time='(\d{4}-\d{2}-\d{2})'/.exec(xml)?.[1];
  const rate = Number(/<Cube currency='INR' rate='([\d.]+)'/.exec(xml)?.[1]);
  if (!date || !Number.isFinite(rate) || rate <= 0) return null;
  return { inrPerEur: rate, date, source: "ECB reference rate" };
}
