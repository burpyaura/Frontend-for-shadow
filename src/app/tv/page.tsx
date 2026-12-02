import type { Metadata } from "next";
import { discover } from "@/lib/tmdb";
import { InfiniteSeriesGrid } from "@/components/infinite-series-grid";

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
      <InfiniteSeriesGrid
        key={sort}
        sort={sort}
        initialPage={results.page}
        initialResults={results.results}
        initialTotalPages={results.total_pages}
      />
    </div>
  );
}
