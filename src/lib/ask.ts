// Finanz AI, retrieval layer (MASTER_PROMPT §8.10). Searches the glossary and lesson cards and answers
// from the best matches. It reads public content only, so it runs in the browser in both modes.
import MiniSearch from "minisearch";

import { GLOSSARY } from "@/content/glossary";
import { LESSONS } from "@/content/lessons";
import type { LessonCard } from "@/content/schema";
import { complianceViolations } from "@/lib/compliance";

export interface Snippet {
  id: string;
  title: string;
  text: string;
  href: string;
}

export const DISCLAIMER = "Education only — not investment advice.";

export const SUGGESTIONS = [
  "What's a SIP?",
  "Direct vs regular plan?",
  "CTC vs in-hand?",
  "How do credit scores work?",
  "Is this tip group legit?",
] as const;

function cardStrings(card: LessonCard): string[] {
  const values: string[] = [];
  for (const [key, value] of Object.entries(card)) {
    if (key === "type" || key === "sourceId" || key === "kind" || key === "id") continue;
    if (typeof value === "string") values.push(value);
    if (Array.isArray(value)) {
      for (const item of value) {
        if (typeof item === "string") values.push(item);
        else if (item && typeof item === "object" && "label" in item && typeof item.label === "string") values.push(item.label);
        else if (item && typeof item === "object" && "feedback" in item && typeof item.feedback === "string") values.push(item.feedback);
      }
    }
  }
  return values;
}

function buildDocuments(): Snippet[] {
  const docs: Snippet[] = [];
  for (const term of GLOSSARY) {
    docs.push({ id: `glossary-${term.term}`, title: term.term, text: term.definition, href: "/learn" });
  }
  for (const lesson of Object.values(LESSONS)) {
    lesson.cards.forEach((card, index) => {
      const text = cardStrings(card).join(" ");
      if (!text) return;
      docs.push({
        id: `${lesson.id}-${index}`,
        title: lesson.title,
        text,
        href: `/lesson/${lesson.id}`,
      });
    });
  }
  return docs;
}

const DOCUMENTS = buildDocuments();

const index = new MiniSearch<Snippet>({
  fields: ["title", "text"],
  storeFields: ["id", "title", "text", "href"],
  searchOptions: { boost: { title: 2 }, prefix: true, fuzzy: 0.15 },
});
index.addAll(DOCUMENTS);

/** The best snippets for a question, one per lesson or term, at most `limit`. */
export function retrieve(question: string, limit = 4): Snippet[] {
  const q = question.trim();
  if (q.length < 2) return [];
  const seen = new Set<string>();
  const out: Snippet[] = [];
  for (const hit of index.search(q)) {
    const doc = DOCUMENTS.find((d) => d.id === hit.id);
    if (!doc || seen.has(doc.href)) continue;
    seen.add(doc.href);
    out.push(doc);
    if (out.length === limit) break;
  }
  return out;
}

export interface AskAnswer {
  answer: string;
  sources: Snippet[];
  mode: "retrieval";
}

const NOT_FOUND =
  "I don't have a lesson on that yet. Try one of the suggestions, or browse Learn for every topic.";

/**
 * Answer from the retrieved snippets only. If the wording breaks the compliance rules, fall back to a
 * neutral pointer to the lessons. Always ends with the education-only disclaimer.
 */
export function answerQuestion(question: string): AskAnswer {
  const sources = retrieve(question);
  if (sources.length === 0) {
    return { answer: `${NOT_FOUND} ${DISCLAIMER}`, sources, mode: "retrieval" };
  }
  const body = `From your lessons: ${sources[0].text}`;
  const candidate = sources.length > 1 ? `${body} See also: ${sources[1].title}.` : body;
  const safe = complianceViolations(candidate).length === 0
    ? candidate
    : "From your lessons, here is where to read more. Open the links below.";
  return { answer: `${safe} ${DISCLAIMER}`, sources, mode: "retrieval" };
}
