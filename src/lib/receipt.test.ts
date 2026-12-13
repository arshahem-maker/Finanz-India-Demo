import { describe, expect, it } from "vitest";
import { sharingSentences } from "./receipt";

describe("receipt sharing sentences", () => {
  it("says none for both when no record exists", () => {
    const s = sharingSentences(undefined);
    expect(s.permitted).toBe("Profile details you allowed to share: none.");
    expect(s.transmitted).toBe("Profile details sent to the partner: none.");
    expect(s.integrity).toBe("ok");
  });
  it("ignores fields when permission was not granted", () => {
    const s = sharingSentences({ granted: false, permittedFields: ["name"], transmittedFields: [] });
    expect(s.permitted).toBe("Profile details you allowed to share: none.");
  });
  it("reports exactly what was permitted and what was sent", () => {
    const s = sharingSentences({ granted: true, permittedFields: ["name", "mobile"], transmittedFields: ["name"] });
    expect(s.permitted).toBe("Profile details you allowed to share: name, mobile.");
    expect(s.transmitted).toBe("Profile details sent to the partner: name.");
    expect(s.integrity).toBe("ok");
  });
  it("flags a field that was sent without permission", () => {
    const s = sharingSentences({ granted: true, permittedFields: ["name"], transmittedFields: ["mobile"] });
    expect(s.integrity).toBe("unexpected_field");
  });
});
