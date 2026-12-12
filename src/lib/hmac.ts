import { createHmac, timingSafeEqual } from 'crypto';

/**
 * HMAC signing for partner postbacks.
 * Partner events are signed with a shared webhook secret to prevent replay and tampering.
 * Uses SHA-256 and constant-time comparison for security.
 */

export function signPostback(
  payload: Record<string, unknown>,
  webhookSecret: string,
): string {
  const json = JSON.stringify(payload);
  const signature = createHmac('sha256', webhookSecret)
    .update(json)
    .digest('hex');
  return signature;
}

/**
 * Verify a postback signature.
 * Returns true if valid, false otherwise.
 * Uses constant-time comparison to prevent timing attacks.
 */
export function verifyPostback(
  payload: Record<string, unknown>,
  webhookSecret: string,
  signature: string,
): boolean {
  try {
    const expected = signPostback(payload, webhookSecret);
    // timingSafeEqual returns true if equal, throws otherwise
    return timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expected, 'hex'),
    );
  } catch {
    // Invalid hex format or other errors
    return false;
  }
}

/**
 * Verify a postback is not too old (within 5 minutes).
 * Returns true if timestamp is within 5 minutes, false otherwise.
 */
export function isPostbackFresh(timestampMs: number, maxAgeMs = 5 * 60 * 1000): boolean {
  const now = Date.now();
  return Math.abs(now - timestampMs) <= maxAgeMs;
}
