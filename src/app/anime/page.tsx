import type { Metadata } from "next";
import { getAnime, getAnimeMovies, type DiscoverOptions } from "@/lib/tmdb";
import { BrowseView } from "@/components/browse-view";
import { MediaRow } from "@/components/media-row";
import { cleanResults } from "@/lib/tmdb";

const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Most popular" },
  { value: "vote_average.desc", label: "Highest rated" },
  { value: "first_air_date.desc", label: "Newest first" },
];

export const metadata: Metadata = {
  title: "Anime",
  description: "Browse trending, top-rated and new anime series and films from TMDB.",
};

export default async function AnimePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const sort = typeof params.sort === "string" ? params.sort : undefined;
  const page = Math.min(Math.max(Number(params.page) || 1, 1), 500);

  const options: DiscoverOptions = { page, sort };
  const [results, films] = await Promise.all([getAnime(page, options.sort), getAnimeMovies()]);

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
        <MediaRow
          title="Anime films"
          type="movie"
          items={cleanResults(films.results).slice(0, 14)}
        />
      </div>
    </div>
  );
}
