import type { Metadata } from "next";
import { discover, getGenres, type DiscoverOptions } from "@/lib/tmdb";
import { BrowseView } from "@/components/browse-view";

const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Most popular" },
  { value: "vote_average.desc", label: "Highest rated" },
  { value: "primary_release_date.desc", label: "Newest first" },
  { value: "revenue.desc", label: "Biggest box office" },
];

export const metadata: Metadata = {
  title: "Movies",
  description: "Browse popular, top-rated and upcoming movies from TMDB.",
};

export default async function MoviesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const genre = typeof params.genre === "string" ? params.genre : undefined;
  const sort = typeof params.sort === "string" ? params.sort : undefined;
  const requestedLanguage = typeof params.language === "string" ? params.language : undefined;
  const language = ["hi", "te", "en"].includes(requestedLanguage ?? "")
    ? requestedLanguage
    : undefined;
  const requestedCategory = typeof params.category === "string" ? params.category : undefined;
  const category = ["cartoon", "animation", "education"].includes(requestedCategory ?? "")
    ? requestedCategory
    : undefined;
  const isCategoryPage = Boolean(language || category || !genre);
  const page = Math.min(Math.max(Number(params.page) || 1, 1), 500);

  const options: DiscoverOptions = { page, genre, sort, language };
  const title =
    category === "cartoon"
      ? "Cartoon Movies"
      : category === "animation"
        ? "Animation Movies"
        : category === "education"
          ? "Educational Documentaries"
          : language === "hi"
            ? "Bollywood Movies"
            : language === "te"
              ? "Tollywood Movies"
              : language === "en"
                ? "Hollywood Movies"
                : genre === "18"
                  ? "Drama Movies"
                  : "All movies";
  const [results, genreList] = await Promise.all([
    discover("movie", options),
    getGenres("movie"),
  ]);

  return (
    <BrowseView
      type="movie"
      eyebrow={isCategoryPage ? undefined : "Discover · Films"}
      title={title}
      description={
        isCategoryPage
          ? undefined
          : "From blockbusters to hidden gems — filter by genre and sort the entire film catalogue."
      }
      results={results}
      genres={genreList.genres}
      activeGenre={genre}
      activeSort={sort ?? "popularity.desc"}
      sortOptions={SORT_OPTIONS}
      basePath="/movies"
      showGenres={!isCategoryPage}
      filterParams={{
        ...(language ? { language } : {}),
        ...(category ? { category } : {}),
      }}
    />
  );
}
