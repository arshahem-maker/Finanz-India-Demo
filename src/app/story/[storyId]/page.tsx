import { notFound } from "next/navigation";

import { LessonPlayer } from "@/components/lesson/lesson-player";
import { getStory } from "@/content/stories";
import type { Lesson } from "@/content/schema";

/** /story/[storyId] — a five-card story from Home. Shown in the lesson player, but records nothing. */
export default async function StoryPage({ params }: { params: Promise<{ storyId: string }> }) {
  const { storyId } = await params;
  const story = getStory(storyId);
  if (!story) notFound();

  // Stories use the lesson card types. The path field is unused for stories.
  const asLesson: Lesson = {
    id: story.id,
    title: story.title,
    pathId: "shield-path",
    minutes: 2,
    cards: story.cards,
  };
  return <LessonPlayer lesson={asLesson} story />;
}
