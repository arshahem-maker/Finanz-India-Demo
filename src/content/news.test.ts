import { describe, expect, it } from "vitest";

import { complianceViolations } from "@/lib/compliance";
import { FACTS } from "@/content/facts";
import { EMOJI_MANIFEST } from "@/content/emoji-manifest";
import { NEWS } from "@/content/news";

// News articles (MASTER_PROMPT_V2 §9.11, §10.3): facts from the register, compliant copy, shipped emoji only.
describe("news articles", () => {
  it("has at least one article", () => {
    expect(NEWS.length).toBeGreaterThan(0);
  });

  for (const article of NEWS) {
    describe(article.id, () => {
      it("cites a fact that exists in the register", () => {
        expect(FACTS).toHaveProperty(article.factId);
      });

      it("uses only shipped emoji", () => {
        for (const name of [article.icon, ...article.meaning.map((m) => m.icon)]) {
          expect(Object.keys(EMOJI_MANIFEST)).toContain(name);
        }
      });

      it("passes the compliance check on every string", () => {
        const strings = [article.title, article.dek, article.asOf, ...article.paragraphs, ...article.meaning.map((m) => m.text)];
        for (const text of strings) {
          expect({ text, violations: complianceViolations(text) }).toEqual({ text, violations: [] });
        }
      });
    });
  }
});
