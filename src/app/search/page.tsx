import type { Metadata } from "next";
import { Search } from "lucide-react";
import { cleanResults, searchMulti } from "@/lib/tmdb";
import { MediaCard } from "@/components/media-card";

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
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">
          Search
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
          {query ? `Results for “${query}”` : "Search the catalogue"}
        </h1>
        {query ? (
          <p className="mt-2 text-sm text-zinc-400">
            {results.length
              ? `${results.length} titles matched your search.`
              : "Nothing matched — try a different spelling or keyword."}
          </p>
        ) : (
          <p className="mt-2 flex items-center gap-2 text-sm text-zinc-400">
            <Search className="size-4" /> Press “/” anywhere, or use the search box above.
          </p>
        )}
      </header>

      {query && results.length ? (
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {results.map((item) => (
            <MediaCard
              key={`${item.media_type ?? "movie"}-${item.id}`}
              item={item}
              sizes="(min-width: 1280px) 15vw, (min-width: 1024px) 18vw, (min-width: 640px) 30vw, 44vw"
            />
          ))}
        </div>
      ) : !query ? (
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 px-6 py-16 text-center">
          <p className="text-sm text-zinc-400">
            Type a title — try “Interstellar”, “Breaking Bad” or “Spirited Away”.
          </p>
        </div>
      ) : null}
    </div>
  );
}
