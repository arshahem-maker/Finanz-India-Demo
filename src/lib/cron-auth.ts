import { timingSafeEqual } from "node:crypto";

/**
 * True only when the header is exactly `Bearer <secret>`. The comparison is constant-time, and an
 * unset secret never matches, so a missing env var cannot open the route.
 */
export function isValidBearer(header: string | null, secret: string | undefined): boolean {
  if (!header || !secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(header);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
