import type { Metadata } from "next";
import { Search } from "lucide-react";
import { cleanResults, searchMulti } from "@/lib/tmdb";
import { BrowseGrid } from "@/components/browse-grid";
import { Pagination } from "@/components/pagination";

export const metadata: Metadata = {
  title: "Search",
  description: "Search movies and series on Shadow Play.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const requestedPage = typeof params.page === "string" ? Number(params.page) : 1;
  const page = Math.min(Math.max(Math.floor(requestedPage) || 1, 1), 500);
  let results: Awaited<ReturnType<typeof searchMulti>> | null = null;
  let failed = false;

  if (query.length >= 2) {
    try {
      results = await searchMulti(query, page);
    } catch {
      failed = true;
    }
  }

  const items = results
    ? cleanResults(results.results).filter((item) => item.media_type === "movie" || item.media_type === "tv")
    : [];
  const hrefFor = (nextPage: number) =>
    `/search?q=${encodeURIComponent(query)}&page=${nextPage}`;

  return (
    <div className="page-pad search-page pb-12">
      <header className="search-page-header">
        <p className="page-eyebrow">Shadow Play</p>
        <h1 className="page-title">Search movies &amp; series</h1>
        <form action="/search" method="get" className="search-page-form" role="search">
          <Search aria-hidden />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search by title..."
            aria-label="Search movies and series"
            minLength={2}
            required
          />
          <button type="submit">Search</button>
        </form>
        {query ? <p className="search-page-query">Results for <strong>“{query}”</strong></p> : null}
      </header>

      {query.length === 1 ? (
        <p className="search-page-state" role="status">Enter at least 2 characters to search.</p>
      ) : null}
      {failed ? (
        <div className="search-page-state search-page-error" role="alert">
          <p>Search is temporarily unavailable. Check your connection and try again.</p>
          <a href={`/search?q=${encodeURIComponent(query)}&page=${page}`}>Try again</a>
        </div>
      ) : null}
      {query.length >= 2 && !failed && items.length ? (
        <>
          <div className="search-page-results-count">Showing {items.length} titles</div>
          <BrowseGrid items={items} type="movie" />
          <Pagination page={page} totalPages={results?.total_pages ?? 1} hrefFor={hrefFor} />
        </>
      ) : null}
      {query.length >= 2 && !failed && !items.length ? (
        <div className="search-page-state">
          <h2>No titles found</h2>
          <p>Try another title or check the spelling.</p>
        </div>
      ) : null}
      {!query ? <p className="search-page-state">Find movies and series from the catalogue.</p> : null}
    </div>
  );
}
