import Link from "next/link";
import type { Genre, MediaType, Paged, MediaItem } from "@/lib/tmdb-shared";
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
  filterParams = {},
  showHeader = true,
  showGenres = true,
}: {
  type: MediaType;
  eyebrow?: string;
  title?: string;
  description?: string;
  results: Paged<MediaItem>;
  genres: Genre[];
  activeGenre?: string;
  activeSort: string;
  sortOptions: { value: string; label: string }[];
  basePath: string;
  filterParams?: Record<string, string>;
  showHeader?: boolean;
  showGenres?: boolean;
}) {
  const currentParams = new URLSearchParams();
  for (const [key, value] of Object.entries(filterParams)) currentParams.set(key, value);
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
    for (const [key, value] of Object.entries(filterParams)) params.set(key, value);
    if (genreId) params.set("genre", String(genreId));
    if (activeSort) params.set("sort", activeSort);
    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  return (
    <div className="page-pad pb-12">
      {showHeader ? (
        <header>
          {eyebrow ? <p className="page-eyebrow">{eyebrow}</p> : null}
          {title ? <h1 className="page-title">{title}</h1> : null}
          {description ? <p className="page-desc">{description}</p> : null}
        </header>
      ) : null}

      <div className="chip-row items-center">
        {showGenres ? (
          <>
            <Link href={genreHref()} className={cn("chip", !activeGenre && "is-active")}>
              All
            </Link>
            {genres.map((genre) => (
              <Link
                key={genre.id}
                href={genreHref(genre.id)}
                className={cn("chip", activeGenre === String(genre.id) && "is-active")}
              >
                {genre.name}
              </Link>
            ))}
          </>
        ) : null}
        <SortSelect value={activeSort} options={sortOptions} />
      </div>

      <div className="mt-6">
        <BrowseGrid items={results.results} type={type} />
      </div>

      <Pagination page={results.page} totalPages={results.total_pages} hrefFor={hrefFor} />
    </div>
  );
}
