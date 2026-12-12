import { describe, expect, it } from "vitest";
import { buildPrompt, generateAnswer, SYSTEM_INSTRUCTION } from "./ask-gemini";
import type { Snippet } from "./ask";

const snippets: Snippet[] = [
  { id: "a", title: "SIP", text: "A fixed amount every month.", href: "/lesson/x" },
];

function stubFetch(body: unknown, ok = true): typeof fetch {
  return (async () => new Response(JSON.stringify(body), { status: ok ? 200 : 500 })) as typeof fetch;
}

const goodBody = { candidates: [{ content: { parts: [{ text: "A SIP is a fixed amount each month. What would you like to know next?" }] } }] };

describe("Gemini answer layer", () => {
  it("the system instruction carries the spec's guardrails", () => {
    expect(SYSTEM_INSTRUCTION).toContain("Never recommend specific securities");
    expect(SYSTEM_INSTRUCTION).toContain("Max 120 words");
    expect(SYSTEM_INSTRUCTION).toContain("End with one follow-up question");
  });

  it("the prompt includes the snippets and the question", () => {
    const prompt = buildPrompt("What's a SIP?", snippets);
    expect(prompt).toContain("[1] SIP: A fixed amount every month.");
    expect(prompt).toContain("Question: What's a SIP?");
  });

  it("returns the model text when it is compliant", async () => {
    const text = await generateAnswer("What's a SIP?", snippets, { apiKey: "k", model: "m", fetchImpl: stubFetch(goodBody) });
    expect(text).toContain("fixed amount");
  });

  it("returns null without a key, without snippets, or on HTTP errors", async () => {
    expect(await generateAnswer("q", snippets, { apiKey: "", model: "m", fetchImpl: stubFetch(goodBody) })).toBeNull();
    expect(await generateAnswer("q", [], { apiKey: "k", model: "m", fetchImpl: stubFetch(goodBody) })).toBeNull();
    expect(await generateAnswer("q", snippets, { apiKey: "k", model: "m", fetchImpl: stubFetch(goodBody, false) })).toBeNull();
  });

  it("blocks non-compliant output, so the caller falls back to retrieval", async () => {
    const bad = { candidates: [{ content: { parts: [{ text: "This fund is guaranteed to double." }] } }] };
    expect(await generateAnswer("q", snippets, { apiKey: "k", model: "m", fetchImpl: stubFetch(bad) })).toBeNull();
  });

  it("returns null on network failure rather than throwing", async () => {
    const failing = (async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;
    expect(await generateAnswer("q", snippets, { apiKey: "k", model: "m", fetchImpl: failing })).toBeNull();
  });
});
