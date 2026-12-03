import type { Metadata } from "next";
import { Suspense } from "react";
import {
  cleanResults,
  getPopularMovies,
  getPopularTV,
  getTrending,
  getUpcoming,
} from "@/lib/tmdb";
import { Hero } from "@/components/hero";
import { MediaRow } from "@/components/media-row";
import { HeroSkeleton, MediaRowSkeleton } from "@/components/skeletons";

export const metadata: Metadata = {
  title: "Shadow Play — Movies, Series & Anime",
  description:
    "Trending movies, series and anime — live from The Movie Database.",
};

async function HeroSection() {
  const trending = await getTrending("week");
  const items = cleanResults(trending.results)
    .filter((item) => item.backdrop_path)
    .slice(0, 5);
  return <Hero items={items} />;
}

async function TrendingRow() {
  const data = await getTrending("day");
  return (
    <MediaRow title="Trending Today" href="/trending" items={data.results} />
  );
}

async function PopularMoviesRow() {
  const data = await getPopularMovies();
  return (
    <MediaRow
      title="Popular Movies"
      href="/movies"
      items={data.results}
      type="movie"
    />
  );
}

async function PopularSeriesRow() {
  const data = await getPopularTV();
  return (
    <MediaRow title="Popular Series" href="/tv" items={data.results} type="tv" />
  );
}

async function NewReleasesRow() {
  const data = await getUpcoming();
  return (
    <MediaRow
      title="New Releases"
      href="/movies?sort=primary_release_date.desc"
      items={data.results}
      type="movie"
    />
  );
}

export default function HomePage() {
  return (
    <div>
      <Suspense fallback={<HeroSkeleton />}>
        <HeroSection />
      </Suspense>

      <Suspense fallback={<MediaRowSkeleton />}>
        <TrendingRow />
      </Suspense>
      <Suspense fallback={<MediaRowSkeleton />}>
        <PopularMoviesRow />
      </Suspense>
      <Suspense fallback={<MediaRowSkeleton />}>
        <PopularSeriesRow />
      </Suspense>
      <Suspense fallback={<MediaRowSkeleton />}>
        <NewReleasesRow />
      </Suspense>

      <p className="no-results" hidden>
        No matches found.
      </p>
    </div>
  );
}
