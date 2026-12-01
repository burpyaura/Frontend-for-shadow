import "server-only";

import type {
  DiscoverOptions,
  Genre,
  MediaDetails,
  MediaItem,
  MediaType,
  Paged,
  TvEpisode,
  TvSeasonDetails,
} from "./tmdb-shared";
export {
  backdropUrl,
  cleanResults,
  displayTitle,
  itemType,
  posterUrl,
  profileUrl,
  releaseYear,
  type CastMember,
  type CrewMember,
  type DiscoverOptions,
  type Genre,
  type MediaDetails,
  type MediaItem,
  type MediaType,
  type Paged,
  type TvEpisode,
  type TvSeasonDetails,
  type Video,
} from "./tmdb-shared";

function apiKey() {
  const key = process.env.TMDB_API_KEY;
  if (!key) throw new Error("TMDB_API_KEY is not configured");
  return key;
}

async function tmdb<T>(
  path: string,
  params: Record<string, string | number | undefined> = {},
  revalidate = 3600,
): Promise<T> {
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  url.searchParams.set("api_key", apiKey());
  url.searchParams.set("language", "en-US");
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }

  const res = await fetch(url, { next: { revalidate } });
  if (!res.ok) {
    throw new Error(`TMDB request failed (${res.status}) for ${path}`);
  }
  return res.json() as Promise<T>;
}

export function getTrending(window: "day" | "week" = "week") {
  return tmdb<Paged<MediaItem>>(`/trending/all/${window}`);
}

export function getPopularMovies(page = 1) {
  return tmdb<Paged<MediaItem>>("/movie/popular", { page });
}

export function getTopRatedMovies(page = 1) {
  return tmdb<Paged<MediaItem>>("/movie/top_rated", { page });
}

export function getNowPlaying(page = 1) {
  return tmdb<Paged<MediaItem>>("/movie/now_playing", { page, region: "US" });
}

export function getUpcoming(page = 1) {
  return tmdb<Paged<MediaItem>>("/movie/upcoming", { page, region: "US" });
}

export function getPopularTV(page = 1) {
  return tmdb<Paged<MediaItem>>("/tv/popular", { page });
}

export function getTopRatedTV(page = 1) {
  return tmdb<Paged<MediaItem>>("/tv/top_rated", { page });
}

export function getAiringToday(page = 1) {
  return tmdb<Paged<MediaItem>>("/tv/airing_today", { page });
}

export function getAnime(page = 1, sortBy = "popularity.desc") {
  return tmdb<Paged<MediaItem>>("/discover/tv", {
    page,
    with_genres: 16,
    with_origin_country: "JP",
    sort_by: sortBy,
    without_genres: "10763,10764",
  });
}

export function getAnimeMovies(page = 1, sortBy = "popularity.desc") {
  return tmdb<Paged<MediaItem>>("/discover/movie", {
    page,
    with_genres: 16,
    with_origin_country: "JP",
    sort_by: sortBy,
  });
}

export function getShortDramas(page = 1, sortBy = "popularity.desc") {
  const sort = TV_SORTS.has(sortBy) ? sortBy : "popularity.desc";
  return tmdb<Paged<MediaItem>>("/discover/tv", {
    page,
    sort_by: sort,
    "with_runtime.lte": 30,
    without_genres: "10763,10764,10767",
    "vote_count.gte": sort === "vote_average.desc" ? 50 : undefined,
  });
}

const MOVIE_SORTS = new Set([
  "popularity.desc",
  "vote_average.desc",
  "primary_release_date.desc",
  "revenue.desc",
]);
const TV_SORTS = new Set(["popularity.desc", "vote_average.desc", "first_air_date.desc"]);

export function discover(
  type: MediaType,
  { page = 1, genre, sort, year, language }: DiscoverOptions = {},
) {
  const allowed = type === "movie" ? MOVIE_SORTS : TV_SORTS;
  const sortBy = sort && allowed.has(sort) ? sort : "popularity.desc";
  const params: Record<string, string | number | undefined> = {
    page,
    sort_by: sortBy,
    with_genres: genre,
    with_original_language: language,
    "vote_count.gte": sortBy === "vote_average.desc" ? 300 : undefined,
  };
  if (year) {
    if (type === "movie") params.primary_release_year = year;
    else params.first_air_date_year = year;
  }
  return tmdb<Paged<MediaItem>>(`/discover/${type}`, params);
}

export function getGenres(type: MediaType) {
  return tmdb<{ genres: Genre[] }>(`/genre/${type}/list`, {}, 86400);
}

export function searchMulti(query: string, page = 1) {
  return tmdb<Paged<MediaItem>>("/search/multi", {
    query,
    page,
    include_adult: "false",
  });
}

export function searchMovies(query: string, page = 1) {
  return tmdb<Paged<MediaItem>>("/search/movie", { query, page, include_adult: "false" });
}

export function searchSeries(query: string, page = 1) {
  return tmdb<Paged<MediaItem>>("/search/tv", { query, page, include_adult: "false" });
}

export function getMediaSummary(type: MediaType, id: number) {
  return tmdb<MediaDetails>(`/${type}/${id}`);
}

export function getMediaDetails(type: MediaType, id: number | string) {
  return tmdb<MediaDetails>(`/${type}/${id}`, {
    append_to_response: "credits,videos,similar,recommendations",
  });
}

export function getTvSeason(id: number | string, seasonNumber: number) {
  return tmdb<TvSeasonDetails>(`/tv/${id}/season/${seasonNumber}`, {
    append_to_response: "videos",
  });
}

export function getTvEpisode(id: number | string, seasonNumber: number, episodeNumber: number) {
  return tmdb<TvEpisode>(`/tv/${id}/season/${seasonNumber}/episode/${episodeNumber}`, {
    append_to_response: "videos",
  });
}
