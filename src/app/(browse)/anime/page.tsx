import type { Metadata } from "next";
import { Suspense } from "react";
import {
  cleanResults,
  getAnime,
  getAnimeMovies,
  type DiscoverOptions,
} from "@/lib/tmdb";
import { BrowseView } from "@/components/browse-view";
import { MediaRow } from "@/components/media-row";
import { MediaRowSkeleton } from "@/components/skeletons";

const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Most popular" },
  { value: "vote_average.desc", label: "Highest rated" },
  { value: "first_air_date.desc", label: "Newest first" },
];

export const metadata: Metadata = {
  title: "Anime",
  description: "Browse trending, top-rated and new anime series and films from TMDB.",
};

async function AnimeFilmsRow() {
  const films = await getAnimeMovies();
  return (
    <MediaRow
      title="Anime films"
      type="movie"
      items={cleanResults(films.results).slice(0, 14)}
    />
  );
}

export default async function AnimePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const sort = typeof params.sort === "string" ? params.sort : undefined;
  const page = Math.min(Math.max(Number(params.page) || 1, 1), 500);

  const options: DiscoverOptions = { page, sort };
  const results = await getAnime(page, options.sort);

  return (
    <div className="anime-page">
      <BrowseView
        type="tv"
        title="Anime"
        results={results}
        genres={[]}
        activeSort={sort ?? "popularity.desc"}
        sortOptions={SORT_OPTIONS}
        basePath="/anime"
        loadMode="anime"
        showGenres={false}
      />
      <div className="-mt-4">
        <Suspense fallback={<MediaRowSkeleton />}>
          <AnimeFilmsRow />
        </Suspense>
      </div>
    </div>
  );
}
