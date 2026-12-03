import type { Genre, MediaType, Paged, MediaItem } from "@/lib/tmdb-shared";
import { InfiniteGrid } from "@/components/infinite-grid";
import { GenreChipLink } from "@/components/genre-chip-link";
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
  loadMode,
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
  loadMode?: "anime" | "short-drama";
  showHeader?: boolean;
  showGenres?: boolean;
}) {
  const currentParams = new URLSearchParams();
  for (const [key, value] of Object.entries(filterParams)) currentParams.set(key, value);
  if (activeGenre) currentParams.set("genre", activeGenre);
  if (activeSort) currentParams.set("sort", activeSort);

  function genreHref(genreId?: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filterParams)) params.set(key, value);
    if (genreId) params.set("genre", String(genreId));
    if (activeSort) params.set("sort", activeSort);
    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  const loadParams = new URLSearchParams(currentParams.toString());
  loadParams.set("type", type);
  if (loadMode) loadParams.set("mode", loadMode);
  const infiniteGridKey = `${basePath}?${loadParams.toString()}`;

  return (
    <div className={`page-pad pb-4 browse-view${showGenres ? "" : " browse-view--no-genres"}`}>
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
            <GenreChipLink href={genreHref()} basePath={basePath} className={cn("chip", !activeGenre && "is-active")}>
              All
            </GenreChipLink>
            {genres.map((genre) => (
              <GenreChipLink
                key={genre.id}
                href={genreHref(genre.id)}
                basePath={basePath}
                className={cn("chip", activeGenre === String(genre.id) && "is-active")}
              >
                {genre.name}
              </GenreChipLink>
            ))}
          </>
        ) : null}
        <SortSelect
          value={activeSort}
          options={sortOptions}
          basePath={basePath}
          currentParams={currentParams.toString()}
        />
      </div>

      <div className="mt-6">
        <InfiniteGrid
          key={infiniteGridKey}
          initialPage={results.page}
          initialResults={results.results}
          initialTotalPages={results.total_pages}
          type={type}
          queryParams={loadParams.toString()}
          storageKey={infiniteGridKey}
        />
      </div>
    </div>
  );
}
