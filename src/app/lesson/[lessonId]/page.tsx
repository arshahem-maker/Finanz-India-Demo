import { connection } from "next/server";
import { notFound } from "next/navigation";

import { LessonPlayer } from "@/components/lesson/lesson-player";
import { getLesson } from "@/content/lessons";

// Full-screen player. It sits outside the learner chrome, so there is no bottom nav.
export default async function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  await connection(); // render per request: the lesson id comes from the URL
  const { lessonId } = await params;
  const lesson = getLesson(lessonId);
  if (!lesson) notFound();
  return <LessonPlayer lesson={lesson} />;
}
