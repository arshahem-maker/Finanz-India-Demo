import { describe, expect, it } from 'vitest';
import { isPostbackFresh, signPostback, verifyPostback } from './hmac';

const payload = {
  refCode: 'FZ-ABCD2345',
  partnerId: 'peepal-invest',
  event: 'activated',
  meta: {},
  timestamp: 1_800_000_000_000,
};
const KEY = 'test-key-for-unit-tests-only';

describe('postback signing', () => {
  it('verifies a payload signed with the same key', () => {
    const sig = signPostback(payload, KEY);
    expect(sig).toMatch(/^[a-f0-9]{64}$/);
    expect(verifyPostback(payload, KEY, sig)).toBe(true);
  });

  it('rejects a changed field', () => {
    const sig = signPostback(payload, KEY);
    expect(verifyPostback({ ...payload, event: 'rejected' }, KEY, sig)).toBe(false);
  });

  it('rejects the wrong key and malformed signatures', () => {
    const sig = signPostback(payload, KEY);
    expect(verifyPostback(payload, 'other-key', sig)).toBe(false);
    expect(verifyPostback(payload, KEY, 'not-hex')).toBe(false);
  });
});

describe('isPostbackFresh', () => {
  it('accepts now and rejects anything older than five minutes', () => {
    const now = Date.now();
    expect(isPostbackFresh(now)).toBe(true);
    expect(isPostbackFresh(now - 6 * 60 * 1000)).toBe(false);
  });
});
