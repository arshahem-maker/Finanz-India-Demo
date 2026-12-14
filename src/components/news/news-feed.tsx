import Link from "next/link";

import { Callout, DisclosureLine, EmojiList, Emoji, LessonTitle } from "@/components/fz";
import { getFact } from "@/content/facts";
import { NEWS, getNews, type NewsArticle } from "@/content/news";

const TINT: Record<NewsArticle["tint"], string> = {
  mint: "bg-tint-mint",
  peach: "bg-tint-peach",
  lilac: "bg-tint-lilac",
  sky: "bg-tint-sky",
};

/** News feed (MASTER_PROMPT_V2 §9.11): explainer cards with an image band, a date chip and a dek. */
export function NewsFeed() {
  return (
    <div className="flex flex-col gap-5 pb-6">
      <div>
        <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.01em] text-ink">News</h1>
        <p className="mt-1 text-[15px] text-ink-3">Money news, explained</p>
      </div>
      {NEWS.map((article) => (
        <Link key={article.id} href={`/news/${article.id}`} className="overflow-hidden rounded-card bg-surface shadow-soft">
          <div className={`grid h-28 place-items-center ${TINT[article.tint]}`} aria-hidden>
            <Emoji name={article.icon} size={64} />
          </div>
          <div className="flex flex-col gap-2 p-4">
            <span className="w-fit rounded-pill bg-chip px-2.5 py-0.5 text-[12px] font-semibold text-ink-2">{article.asOf}</span>
            <h2 className="text-[18px] font-bold leading-6 text-ink">{article.title}</h2>
            <p className="text-[15px] leading-6 text-ink-2">{article.dek}</p>
            <p className="text-[13px] text-ink-3">3 min read</p>
          </div>
        </Link>
      ))}
      <DisclosureLine />
    </div>
  );
}

/** One article (MASTER_PROMPT_V2 §9.11). Paragraphs, a fact with its source, and what it means for you. */
export function NewsArticleView({ id }: { id: string }) {
  const article = getNews(id);
  if (!article) return null;
  const fact = getFact(article.factId);
  return (
    <article className="flex flex-col gap-5 pb-6">
      <Link href="/news" className="text-[15px] font-semibold text-grass underline underline-offset-4">
        ← News
      </Link>
      <h1 className="flex items-start gap-3 text-[28px] font-bold leading-[34px] tracking-[-0.01em] text-ink">
        <Emoji name={article.icon} size={40} />
        <LessonTitle title={article.title} />
      </h1>
      <p className="text-[13px] text-ink-3">As of {article.asOf}</p>
      {article.paragraphs.map((p) => (
        <p key={p} className="text-[17px] leading-7 text-ink-2">
          {p}
        </p>
      ))}
      {fact ? <Callout variant="fact" source={fact.source}>{fact.text}</Callout> : null}
      <section aria-labelledby="meaning" className="flex flex-col gap-3">
        <h2 id="meaning" className="text-[20px] font-bold text-ink">What it means for you</h2>
        <EmojiList items={article.meaning} />
      </section>
      <DisclosureLine />
    </article>
  );
}
