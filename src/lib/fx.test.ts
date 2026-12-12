import { describe, expect, it } from "vitest";

import { parseEcbInrRate } from "@/lib/fx";

const SAMPLE = `<gesmes:Envelope><Cube><Cube time='2026-12-11'><Cube currency='USD' rate='1.1'/><Cube currency='INR' rate='100.95'/></Cube></Cube></gesmes:Envelope>`;

describe("parseEcbInrRate", () => {
  it("reads the INR rate and its date", () => {
    expect(parseEcbInrRate(SAMPLE)).toEqual({
      inrPerEur: 100.95,
      date: "2026-12-11",
      source: "ECB reference rate",
    });
  });

  it("returns null when INR is missing", () => {
    expect(parseEcbInrRate(SAMPLE.replace("INR", "XXX"))).toBeNull();
  });

  it("returns null for a non-positive rate or no date", () => {
    expect(parseEcbInrRate(SAMPLE.replace("100.95", "0"))).toBeNull();
    expect(parseEcbInrRate(SAMPLE.replace("time='2026-12-11'", "time='x'"))).toBeNull();
  });
});
