import type { Metadata } from "next";
import { discover } from "@/lib/tmdb";
import { InfiniteSeriesGrid } from "@/components/infinite-series-grid";
import { SortSelect } from "@/components/browse-controls";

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
  const sort = typeof params.sort === "string" ? params.sort : undefined;
  const page = Math.min(Math.max(Number(params.page) || 1, 1), 500);

  const results = await discover("tv", { page, sort });

  return (
    <div className="page-pad pb-12">
      <div className="chip-row items-center">
        <SortSelect value={sort ?? "popularity.desc"} options={SORT_OPTIONS} />
      </div>
      <div className="mt-6">
        <InfiniteSeriesGrid
          key={sort ?? "popularity.desc"}
          sort={sort ?? "popularity.desc"}
          initialPage={results.page}
          initialResults={results.results}
          initialTotalPages={results.total_pages}
        />
      </div>
    </div>
  );
}
