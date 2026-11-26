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
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">
          The pulse right now
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
          Trending {window === "day" ? "today" : "this week"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400 sm:text-base">
          The titles everyone is watching across movies and series, refreshed daily.
        </p>
      </header>

      <div className="mt-6 inline-flex rounded-full border border-white/10 bg-white/5 p-1">
        {(
          [
            { value: "day", label: "Today" },
            { value: "week", label: "This week" },
          ] as const
        ).map((option) => (
          <a
            key={option.value}
            href={`/trending?window=${option.value}`}
            className={
              option.value === window
                ? "brand-gradient rounded-full px-4 py-1.5 text-xs font-bold text-black"
                : "rounded-full px-4 py-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
            }
          >
            {option.label}
          </a>
        ))}
      </div>

      {results.length ? (
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {results.map((item, index) => (
            <div key={item.id} className="relative">
              <span className="absolute -left-1 -top-1 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-amber-400/50 bg-black text-xs font-black text-amber-300">
                {index + 1}
              </span>
              <MediaCard
                item={item}
                sizes="(min-width: 1280px) 15vw, (min-width: 1024px) 18vw, (min-width: 640px) 30vw, 44vw"
              />
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-8 rounded-2xl border border-white/10 bg-white/5 px-6 py-16 text-center text-sm text-zinc-400">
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
