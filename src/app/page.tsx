import type { Metadata } from "next";
import {
  cleanResults,
  getPopularMovies,
  getTopRatedMovies,
  getTrending,
  getUpcoming,
  type MediaItem,
} from "@/lib/tmdb";
import { FeedPills, type FeedKey } from "@/components/feed-pills";
import { Hero } from "@/components/hero";
import { CategoryCards } from "@/components/category-cards";
import { MediaRow } from "@/components/media-row";

export const metadata: Metadata = {
  title: "Shadow Play — Movies, Series & Anime",
  description:
    "Trending movies, series and anime — live from The Movie Database.",
};

const FEED_TITLES: Record<FeedKey, { title: string; seeAll: string }> = {
  trending: { title: "Trending", seeAll: "/trending" },
  top: { title: "Top Rated", seeAll: "/movies?sort=vote_average.desc" },
  recent: { title: "Recently Added", seeAll: "/movies" },
  watched: { title: "Most Watched", seeAll: "/movies?sort=revenue.desc" },
};

async function getFeed(feed: FeedKey): Promise<MediaItem[]> {
  if (feed === "top") return (await getTopRatedMovies()).results;
  if (feed === "recent") return (await getUpcoming()).results;
  if (feed === "watched") return (await getPopularMovies()).results;
  return (await getTrending("week")).results;
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const feed: FeedKey =
    params.feed === "top" || params.feed === "recent" || params.feed === "watched"
      ? params.feed
      : "trending";

  const [trendingWeek, feedItems] = await Promise.all([
    getTrending("week"),
    getFeed(feed),
  ]);

  const heroItems = cleanResults(trendingWeek.results)
    .filter((item) => item.backdrop_path)
    .slice(0, 5);

  const { title, seeAll } = FEED_TITLES[feed];

  return (
    <div>
      <FeedPills active={feed} />

      <Hero items={heroItems} />

      <section className="section categories-section">
        <div className="section-head">
          <h2 className="section-title">Categories</h2>
          <a href="/movies" className="see-all">
            See All
            <span aria-hidden>›</span>
          </a>
        </div>
        <CategoryCards />
      </section>

      <MediaRow title={title} href={seeAll} items={feedItems} />

      <p className="no-results" hidden>
        No matches found.
      </p>
    </div>
  );
}
