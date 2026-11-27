import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import {
  cleanResults,
  getMediaSummary,
  getTrending,
  searchMovies,
  searchMulti,
  searchSeries,
  type MediaDetails,
  type MediaItem,
  type MediaType,
  type Paged,
} from "@/lib/tmdb";
import { displayTitle, itemType, posterUrl } from "@/lib/tmdb-shared";
import { SearchControls, type SearchCategory, type TrendingSearch } from "@/components/search-controls";

export const metadata: Metadata = {
  title: "Search",
  description: "Search movies, series and anime on Shadow Play.",
};

type SearchEntry = { item: MediaItem; details: MediaDetails | null };
const CATEGORIES = new Set<SearchCategory>(["movie", "series", "anime", "short-tv"]);

function languageName(code?: string) {
  if (!code) return null;
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

function countryName(code?: string) {
  if (!code) return null;
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

async function enrichResults(items: MediaItem[], fallbackType: MediaType): Promise<SearchEntry[]> {
  return Promise.all(items.map(async (item) => {
    const type = itemType(item, fallbackType);
    try {
      return { item, details: await getMediaSummary(type, item.id) };
    } catch {
      return { item, details: null };
    }
  }));
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const requestedCategory = typeof params.category === "string" ? params.category as SearchCategory : "movie";
  const category = CATEGORIES.has(requestedCategory) ? requestedCategory : "movie";
  const requestedPage = typeof params.page === "string" ? Number(params.page) : 1;
  const page = Math.min(Math.max(Math.floor(requestedPage) || 1, 1), 500);

  const trendingResponse = await getTrending("day").catch(() => null);
  const trending: TrendingSearch[] = cleanResults(trendingResponse?.results ?? [])
    .filter((item) => item.media_type === "movie" || item.media_type === "tv")
    .slice(0, 8)
    .map((item, index) => ({
      id: item.id,
      type: itemType(item),
      title: displayTitle(item),
      rank: index + 1,
    }));

  let response: Paged<MediaItem> | null = null;
  let failed = false;
  if (query.length >= 2) {
    try {
      if (category === "movie") response = await searchMovies(query, page);
      else if (category === "series" || category === "short-tv") response = await searchSeries(query, page);
      else response = await searchMulti(query, page);
    } catch {
      failed = true;
    }
  }

  const sourceItems = cleanResults(response?.results ?? []).filter((item) => {
    if (category === "movie") return item.media_type !== "tv";
    if (category === "series" || category === "short-tv") return item.media_type !== "movie";
    return item.media_type === "movie" || item.media_type === "tv";
  });
  const fallbackType: MediaType = category === "movie" ? "movie" : "tv";
  const enriched = query.length >= 2 ? await enrichResults(sourceItems, fallbackType) : [];
  const results = category === "anime"
    ? enriched.filter(({ item, details }) => {
        const genres = details?.genres?.map((genre) => genre.id) ?? item.genre_ids ?? [];
        const countries = details?.origin_country ?? item.origin_country ?? [];
        return genres.includes(16) && (item.original_language === "ja" || countries.includes("JP"));
      })
    : category === "short-tv"
      ? enriched.filter(({ details }) => details?.episode_run_time?.some((minutes) => minutes <= 30))
      : enriched;
  const trendingRanks = new Map(trending.map((item) => [`${item.type}-${item.id}`, item.rank]));

  return (
    <div className="dedicated-search-page">
      <div className="search-screen">
        <SearchControls query={query} category={category} trending={trending} />

        <section className="search-results-section" aria-label={`${category} search results`}>
          {query.length === 1 ? (
            <p className="search-state" role="status">Enter at least 2 characters to search.</p>
          ) : null}
          {failed ? (
            <div className="search-state search-state-error" role="alert">
              <p>Search is temporarily unavailable. Check your connection and try again.</p>
              <Link href={`/search?q=${encodeURIComponent(query)}&category=${category}&page=${page}`}>Try again</Link>
            </div>
          ) : null}
          {query.length >= 2 && !failed && results.length ? (
            <>
              <p className="search-result-count">{results.length} results for “{query}”</p>
              <ol className="search-result-list">
                {results.map(({ item, details }, index) => {
                  const type = itemType(item, fallbackType);
                  const title = displayTitle(item);
                  const poster = posterUrl(item.poster_path, "w342");
                  const year = (item.release_date || item.first_air_date || "").slice(0, 4);
                  const country = details?.production_countries?.[0]?.name ?? countryName(details?.origin_country?.[0] ?? item.origin_country?.[0]);
                  const genre = details?.genres?.[0]?.name;
                  const rank = trendingRanks.get(`${type}-${item.id}`);

                  return (
                    <li key={`${type}-${item.id}`}>
                      <Link href={`/title/${type}/${item.id}/trailer`} className="search-result-item">
                        <span className="search-result-poster">
                          {poster ? <Image src={poster} alt={title} fill sizes="76px" className="object-cover" /> : <span>{title}</span>}
                          {rank ? <span className="search-result-rank">{String(rank).padStart(2, "0")}</span> : null}
                        </span>
                        <span className="search-result-copy">
                          <span className="search-result-title">{title}</span>
                          <span className="search-result-type">{type === "movie" ? "Movie" : "Series"}</span>
                          <span className="search-result-meta">
                            {languageName(item.original_language) ? <span>{languageName(item.original_language)}</span> : null}
                            {item.vote_average > 0 ? <span className="search-result-rating"><Star aria-hidden />{item.vote_average.toFixed(1)}</span> : null}
                            {year ? <span>{year}</span> : null}
                            {country ? <span>{country}</span> : null}
                            {genre ? <span>{genre}</span> : null}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
              {response && response.total_pages > 1 ? (
                <nav className="search-pagination" aria-label="Search result pages">
                  {page > 1 ? <Link href={`/search?q=${encodeURIComponent(query)}&category=${category}&page=${page - 1}`}>Previous</Link> : <span />}
                  <span>Page {page} of {response.total_pages}</span>
                  {page < response.total_pages ? <Link href={`/search?q=${encodeURIComponent(query)}&category=${category}&page=${page + 1}`}>Next</Link> : <span />}
                </nav>
              ) : null}
            </>
          ) : null}
          {query.length >= 2 && !failed && !results.length ? (
            <div className="search-state"><h2>No results found</h2><p>Try another title or choose a different category.</p></div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
