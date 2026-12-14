// Finanz AI, retrieval layer (MASTER_PROMPT §8.10). Searches the glossary and lesson cards and answers
// from the best matches. It reads public content only, so it runs in the browser in both modes.
import MiniSearch from "minisearch";

import { REVIEWED_ANSWERS } from "@/content/ask-answers";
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
        // Wrong quiz options are distractors, not facts: never quote them back as an answer.
        else if (
          item &&
          typeof item === "object" &&
          "label" in item &&
          typeof item.label === "string"
        ) {
          if (!("correct" in item) || item.correct === true) values.push(item.label);
        } else if (
          item &&
          typeof item === "object" &&
          "feedback" in item &&
          typeof item.feedback === "string"
        )
          values.push(item.feedback);
      }
    }
  }
  return values;
}

function buildDocuments(): Snippet[] {
  const docs: Snippet[] = [];
  for (const term of GLOSSARY) {
    docs.push({
      id: `glossary-${term.term}`,
      title: term.term,
      text: term.definition,
      href: "/academy",
    });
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

// Question words that carry no topic. Removed before looking for a glossary term.
const STOPWORDS = new Set([
  "what",
  "whats",
  "what's",
  "is",
  "a",
  "an",
  "the",
  "how",
  "do",
  "does",
  "work",
  "works",
  "vs",
  "my",
  "this",
  "it",
  "of",
  "to",
  "for",
  "can",
  "i",
  "should",
  "why",
  "are",
  "in",
  "on",
]);

function normalise(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[?!.,]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 0 && !STOPWORDS.has(t));
}

/** The best snippets for a question, one per lesson or term, at most `limit`. A glossary term named in the
 * question ranks first, since it is the most direct answer. */
export function retrieve(question: string, limit = 4): Snippet[] {
  const q = question.trim();
  if (q.length < 2) return [];
  const tokens = normalise(q);
  const termHits = DOCUMENTS.filter(
    (d) => d.id.startsWith("glossary-") && tokens.includes(d.title.toLowerCase()),
  );
  const seen = new Set<string>();
  const out: Snippet[] = [];
  const candidates = [
    ...termHits,
    ...index.search(q).map((hit) => DOCUMENTS.find((d) => d.id === hit.id)),
  ];
  for (const doc of candidates) {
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
  mode: "retrieval" | "reviewed";
}

const NOT_FOUND =
  "I don't have a lesson on that yet. Try one of the suggestions, or browse Learn for every topic.";

/**
 * Answer from the retrieved snippets only. If the wording breaks the compliance rules, fall back to a
 * neutral pointer to the lessons. Always ends with the education-only disclaimer.
 */
/** Asks for a named fund, stock, bank or card, or for a return figure. Finanz never picks one. */
const PICK_PATTERN =
  /\b(which|what|best|good|should i (buy|invest|pick|choose)|recommend)\b.*\b(fund|stock|share|bank|card|mutual fund|etf|scheme)s?\b|\b(\d+\s?%|returns?)\b.*\b(guarantee|promise|will i get|double)\b/i;

const REFUSAL =
  "Finanz cannot recommend a fund, stock, bank or card, or promise a return. Here is what to check first: the fees, the risk, and how long you can stay invested.";

const NAMED_REFUSAL =
  "Finanz does not name providers or promise returns. Ask about the idea instead, such as how a SIP works or how fees reduce returns.";

export function answerQuestion(question: string): AskAnswer {
  if (PICK_PATTERN.test(question)) {
    return { answer: `${REFUSAL} ${DISCLAIMER}`, sources: [], mode: "retrieval" };
  }
  // The answer is checked, but a question that names a provider or promises a return must be refused too.
  if (complianceViolations(question).length > 0) {
    return { answer: `${NAMED_REFUSAL} ${DISCLAIMER}`, sources: [], mode: "retrieval" };
  }
  const reviewed = REVIEWED_ANSWERS[question.trim()];
  if (reviewed) {
    const sources: Snippet[] = reviewed.lessonIds
      .filter((id) => LESSONS[id])
      .map((id) => ({ id, title: LESSONS[id].title, text: LESSONS[id].title, href: `/lesson/${id}` }));
    return { answer: `From your lessons: ${reviewed.answer} ${DISCLAIMER}`, sources, mode: "reviewed" };
  }
  const sources = retrieve(question);
  if (sources.length === 0) {
    return { answer: `${NOT_FOUND} ${DISCLAIMER}`, sources, mode: "retrieval" };
  }
  const body = `From your lessons: ${sources[0].text}`;
  const candidate = sources.length > 1 ? `${body} See also: ${sources[1].title}.` : body;
  const safe =
    complianceViolations(candidate).length === 0
      ? candidate
      : "From your lessons, here is where to read more. Open the links below.";
  return { answer: `${safe} ${DISCLAIMER}`, sources, mode: "retrieval" };
}
