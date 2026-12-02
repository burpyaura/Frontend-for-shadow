import type { Metadata } from "next";
import { getShortDramas } from "@/lib/tmdb";
import { BrowseView } from "@/components/browse-view";

const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Most popular" },
  { value: "vote_average.desc", label: "Highest rated" },
  { value: "first_air_date.desc", label: "Newest first" },
];

export const metadata: Metadata = {
  title: "Short Drama",
  description: "Binge-worthy short drama series with episodes under 30 minutes.",
};

export default async function ShortDramaPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const sort = typeof params.sort === "string" ? params.sort : undefined;
  const page = Math.min(Math.max(Number(params.page) || 1, 1), 500);

  const results = await getShortDramas(page, sort);

  return (
    <div className="short-drama-page">
      <BrowseView
        type="tv"
        eyebrow="Discover · Short form"
        title="Short Drama"
        description="Quick-hit drama series — every episode runs under 30 minutes."
        results={results}
        genres={[]}
        activeSort={sort ?? "popularity.desc"}
        sortOptions={SORT_OPTIONS}
        basePath="/short-drama"
        showGenres={false}
      />
    </div>
  );
}
