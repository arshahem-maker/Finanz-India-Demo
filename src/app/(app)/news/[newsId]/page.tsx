import { notFound } from "next/navigation";

import { NewsArticleView } from "@/components/news/news-feed";
import { getNews } from "@/content/news";

/** /news/[newsId]: one explainer. Unknown ids are a 404. */
export default async function NewsArticlePage({ params }: { params: Promise<{ newsId: string }> }) {
  const { newsId } = await params;
  if (!getNews(newsId)) notFound();
  return (
    <div className="px-5 pt-2">
      <NewsArticleView id={newsId} />
    </div>
  );
}
