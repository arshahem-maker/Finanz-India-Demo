import { describe, expect, it } from 'vitest';
import { generateRefCode, REF_CODE_PATTERN } from './ref-code';

describe('generateRefCode', () => {
  it('returns FZ- plus 8 Crockford base32 characters', () => {
    for (let i = 0; i < 200; i++) {
      expect(generateRefCode()).toMatch(REF_CODE_PATTERN);
    }
  });

  it('never uses the ambiguous letters I, L, O or U', () => {
    for (let i = 0; i < 200; i++) {
      expect(generateRefCode().slice(3)).not.toMatch(/[ILOU]/);
    }
  });

  it('is not repeating in a small sample', () => {
    const codes = new Set(Array.from({ length: 500 }, () => generateRefCode()));
    expect(codes.size).toBe(500);
  });
});
