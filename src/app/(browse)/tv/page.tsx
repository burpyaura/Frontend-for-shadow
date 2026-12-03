import type { Metadata } from "next";
import { discover } from "@/lib/tmdb";
import { InfiniteGrid } from "@/components/infinite-grid";

export const metadata: Metadata = {
  title: "Series",
  description: "Browse popular, top-rated and new TV series from TMDB.",
};

export default async function TVPage() {
  const sort = "popularity.desc";
  const results = await discover("tv", { sort });

  return (
    <div className="page-pad series-page">
      <header>
        <h1 className="page-title">Series</h1>
      </header>
      <InfiniteGrid
        key={sort}
        initialPage={results.page}
        initialResults={results.results}
        initialTotalPages={results.total_pages}
        type="tv"
        queryParams={new URLSearchParams({ type: "tv", sort }).toString()}
        storageKey={`/tv?type=tv&sort=${sort}`}
      />
    </div>
  );
}
