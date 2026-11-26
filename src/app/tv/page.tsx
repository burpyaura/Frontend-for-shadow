import type { Metadata } from "next";
import { discover, getGenres, type DiscoverOptions } from "@/lib/tmdb";
import { BrowseView } from "@/components/browse-view";

const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Most popular" },
  { value: "vote_average.desc", label: "Highest rated" },
  { value: "first_air_date.desc", label: "Newest first" },
];

export const metadata: Metadata = {
  title: "Series",
  description: "Browse popular, top-rated and new TV series from TMDB.",
};

export default async function TVPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const genre = typeof params.genre === "string" ? params.genre : undefined;
  const sort = typeof params.sort === "string" ? params.sort : undefined;
  const page = Math.min(Math.max(Number(params.page) || 1, 1), 500);

  const options: DiscoverOptions = { page, genre, sort };
  const [results, genreList] = await Promise.all([
    discover("tv", options),
    getGenres("tv"),
  ]);

  return (
    <BrowseView
      type="tv"
      eyebrow="Discover · Television"
      title="All series"
      description="Binge-worthy dramas, comedies and docs — filter by genre and sort the catalogue."
      results={results}
      genres={genreList.genres}
      activeGenre={genre}
      activeSort={sort ?? "popularity.desc"}
      sortOptions={SORT_OPTIONS}
      basePath="/tv"
    />
  );
}
