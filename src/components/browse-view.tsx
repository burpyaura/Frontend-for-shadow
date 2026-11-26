import Link from "next/link";
import type { Genre, MediaType, Paged, MediaItem } from "@/lib/tmdb";
import { BrowseGrid } from "@/components/browse-grid";
import { Pagination } from "@/components/pagination";
import { SortSelect } from "@/components/browse-controls";
import { cn } from "@/lib/utils";

export function BrowseView({
  type,
  eyebrow,
  title,
  description,
  results,
  genres,
  activeGenre,
  activeSort,
  sortOptions,
  basePath,
  showGenres = true,
}: {
  type: MediaType;
  eyebrow: string;
  title: string;
  description: string;
  results: Paged<MediaItem>;
  genres: Genre[];
  activeGenre?: string;
  activeSort: string;
  sortOptions: { value: string; label: string }[];
  basePath: string;
  showGenres?: boolean;
}) {
  const currentParams = new URLSearchParams();
  if (activeGenre) currentParams.set("genre", activeGenre);
  if (activeSort) currentParams.set("sort", activeSort);

  function hrefFor(page: number) {
    const params = new URLSearchParams(currentParams.toString());
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  function genreHref(genreId?: number) {
    const params = new URLSearchParams();
    if (genreId) params.set("genre", String(genreId));
    if (activeSort) params.set("sort", activeSort);
    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">
          {eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400 sm:text-base">
          {description}
        </p>
      </header>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        {showGenres ? (
          <div className="no-scrollbar -mx-1 flex max-w-full gap-2 overflow-x-auto px-1">
            <Link
              href={genreHref()}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                !activeGenre
                  ? "brand-gradient border-transparent text-black"
                  : "border-white/10 bg-white/5 text-zinc-300 hover:border-amber-400/40 hover:text-amber-300",
              )}
            >
              All
            </Link>
            {genres.map((genre) => (
              <Link
                key={genre.id}
                href={genreHref(genre.id)}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                  activeGenre === String(genre.id)
                    ? "brand-gradient border-transparent text-black"
                    : "border-white/10 bg-white/5 text-zinc-300 hover:border-amber-400/40 hover:text-amber-300",
                )}
              >
                {genre.name}
              </Link>
            ))}
          </div>
        ) : (
          <span />
        )}
        <SortSelect value={activeSort} options={sortOptions} />
      </div>

      <div className="mt-8">
        <BrowseGrid items={results.results} type={type} />
      </div>

      <Pagination page={results.page} totalPages={results.total_pages} hrefFor={hrefFor} />
    </div>
  );
}
