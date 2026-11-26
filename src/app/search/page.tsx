import type { Metadata } from "next";
import { cleanResults, searchMulti } from "@/lib/tmdb";
import { MediaCard } from "@/components/media-card";
import { BrowseGrid } from "@/components/browse-grid";

export const metadata: Metadata = {
  title: "Search",
  description: "Search movies, series and anime on Shadow Play.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";

  const results = query
    ? cleanResults((await searchMulti(query)).results)
    : [];

  return (
    <div className="page-pad pb-12">
      <header>
        <p className="page-eyebrow">Search</p>
        <h1 className="page-title">
          {query ? `“${query}”` : "Search the catalogue"}
        </h1>
        {query ? (
          <p className="page-desc">
            {results.length
              ? `${results.length} titles matched your search.`
              : "Nothing matched — try a different spelling or keyword."}
          </p>
        ) : (
          <p className="page-desc">
            Type in the search bar above — try “Interstellar”, “Breaking Bad” or
            “Spirited Away”.
          </p>
        )}
      </header>

      {query && results.length ? (
        <div className="mt-6">
          <BrowseGrid items={results} type="movie" />
        </div>
      ) : null}
    </div>
  );
}
