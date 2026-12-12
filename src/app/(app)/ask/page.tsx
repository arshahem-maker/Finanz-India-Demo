import { AskScreen } from "@/components/ask/ask-screen";

/** /ask — Finanz AI. Answers from the lessons and glossary. ?q= pre-fills the question. */
export default async function AskPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return <AskScreen initialQuestion={typeof q === "string" ? q.slice(0, 300) : ""} />;
}
