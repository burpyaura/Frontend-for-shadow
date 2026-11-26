import type { Metadata } from "next";
import {
  cleanResults,
  getPopularMovies,
  getPopularTV,
  getTrending,
  getUpcoming,
  type MediaItem,
} from "@/lib/tmdb";
import { Hero } from "@/components/hero";
import { MediaRow } from "@/components/media-row";

export const metadata: Metadata = {
  title: "Shadow Play — Movies, Series & Anime",
  description:
    "Trending movies, series and anime — live from The Movie Database.",
};

async function getFeed(feed: "trending" | "movies" | "series" | "releases"): Promise<MediaItem[]> {
  if (feed === "movies") return (await getPopularMovies()).results;
  if (feed === "series") return (await getPopularTV()).results;
  if (feed === "releases") return (await getUpcoming()).results;
  return (await getTrending("day")).results;
}

export default async function HomePage() {
  const [heroTrending, trendingToday, popularMovies, popularSeries, newReleases] =
    await Promise.all([
      getTrending("week"),
      getFeed("trending"),
      getFeed("movies"),
      getFeed("series"),
      getFeed("releases"),
    ]);

  const heroItems = cleanResults(heroTrending.results)
    .filter((item) => item.backdrop_path)
    .slice(0, 5);

  return (
    <div>
      <Hero items={heroItems} />

      <MediaRow title="Trending Today" href="/trending" items={trendingToday} />
      <MediaRow title="Popular Movies" href="/movies" items={popularMovies} type="movie" />
      <MediaRow title="Popular Series" href="/tv" items={popularSeries} type="tv" />
      <MediaRow title="New Releases" href="/movies?sort=primary_release_date.desc" items={newReleases} type="movie" />

      <p className="no-results" hidden>
        No matches found.
      </p>
    </div>
  );
}
