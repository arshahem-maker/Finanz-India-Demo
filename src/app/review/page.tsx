import { connection } from "next/server";

import { PracticeSession } from "@/components/practice/practice-session";

// /review — practice to refill hearts. Full-screen like the lesson player, so there is no tab bar.
export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  await connection(); // per request: the return link comes from the URL
  const { from } = await searchParams;
  const back = from && /^[a-z0-9-]{1,64}$/.test(from) ? from : null;
  return <PracticeSession backLessonId={back} />;
}
