/**
 * Lead reference codes: "FZ-" + 8 characters from Crockford base32 (no I, L, O, U).
 * Uses crypto.getRandomValues, never Math.random, because the code is the only handle a partner sees.
 */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // 32 symbols, so byte % 32 is unbiased

export function generateRefCode(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let code = '';
  for (const byte of bytes) {
    code += ALPHABET[byte % 32];
  }
  return `FZ-${code}`;
}

export const REF_CODE_PATTERN = /^FZ-[0-9A-HJKMNP-TV-Z]{8}$/;
