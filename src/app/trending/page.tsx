import type { Metadata } from "next";
import { cleanResults, getTrending } from "@/lib/tmdb";
import { MediaCard } from "@/components/media-card";
import { Pagination } from "@/components/pagination";

export const metadata: Metadata = {
  title: "Trending",
  description: "What the world is watching right now, live from TMDB.",
};

export default async function TrendingPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const window = params.window === "day" ? "day" : "week";
  const data = await getTrending(window);
  const results = cleanResults(data.results);

  return (
    <div className="page-pad pb-12">
      <header>
        <p className="page-eyebrow">The pulse right now</p>
        <h1 className="page-title">Trending {window === "day" ? "today" : "this week"}</h1>
        <p className="page-desc">
          The titles everyone is watching across movies and series, refreshed daily.
        </p>
      </header>

      <div className="chip-row">
        {(
          [
            { value: "day", label: "Today" },
            { value: "week", label: "This week" },
          ] as const
        ).map((option) => (
          <a
            key={option.value}
            href={`/trending?window=${option.value}`}
            className={`chip${option.value === window ? " is-active" : ""}`}
          >
            {option.label}
          </a>
        ))}
      </div>

      {results.length ? (
        <div className="grid-posters mt-6">
          {results.map((item, index) => (
            <div key={item.id} className="relative">
              <span
                className={`trending-rank${index < 3 ? " is-top" : ""} absolute -left-1.5 -top-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black`}
                style={{
                  background: index < 3 ? "#E8174F" : "rgba(16,16,20,0.9)",
                  color: index < 3 ? "#fff" : "var(--gold)",
                  border: index < 3 ? "none" : "1px solid rgba(255,197,49,0.4)",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.55)",
                }}
              >
                {index + 1}
              </span>
              <MediaCard item={item} sizes="(max-width: 430px) 46vw, 200px" />
            </div>
          ))}
        </div>
      ) : (
        <p className="no-results mt-6">
          Trending data is unavailable right now — check back soon.
        </p>
      )}

      {data.total_pages > 1 ? (
        <Pagination
          page={data.page}
          totalPages={Math.min(data.total_pages, 100)}
          hrefFor={(page) =>
            `/trending?window=${window}${page > 1 ? `&page=${page}` : ""}`
          }
        />
      ) : null}
    </div>
  );
}
