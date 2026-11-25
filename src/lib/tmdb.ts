import "server-only";

const API_BASE = "https://api.themoviedb.org/3";

export type MediaType = "movie" | "tv";

export interface MediaItem {
  id: number;
  media_type?: MediaType | "person";
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  original_language?: string;
  popularity?: number;
  adult?: boolean;
}

export interface Genre {
  id: number;
  name: string;
}

export interface CastMember {
  id: number;
  name: string;
  character?: string;
  profile_path: string | null;
  order: number;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface MediaDetails extends MediaItem {
  tagline?: string;
  status?: string;
  runtime?: number;
  number_of_seasons?: number;
  number_of_episodes?: number;
  genres?: Genre[];
  credits?: { cast: CastMember[]; crew: CrewMember[] };
  videos?: { results: Video[] };
  similar?: { results: MediaItem[] };
  recommendations?: { results: MediaItem[] };
  networks?: { id: number; name: string; logo_path: string | null }[];
  production_companies?: { id: number; name: string; logo_path: string | null }[];
  seasons?: {
    id: number;
    name: string;
    season_number: number;
    episode_count: number;
    poster_path: string | null;
    air_date: string | null;
  }[];
  homepage?: string;
}

export interface Paged<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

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
  const url = new URL(`${API_BASE}${path}`);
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

export function posterUrl(path: string | null | undefined, size = "w500") {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}

export function backdropUrl(path: string | null | undefined, size = "w1280") {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}

export function profileUrl(path: string | null | undefined, size = "w185") {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}

export function displayTitle(item: Pick<MediaItem, "title" | "name">) {
  return item.title || item.name || "Untitled";
}

export function releaseYear(item: MediaItem) {
  const date = item.release_date || item.first_air_date;
  return date ? date.slice(0, 4) : null;
}

export function itemType(item: MediaItem, fallback?: MediaType): MediaType {
  if (item.media_type === "movie" || item.media_type === "tv") return item.media_type;
  return fallback ?? (item.first_air_date !== undefined ? "tv" : "movie");
}

export function cleanResults<T extends { media_type?: string; adult?: boolean }>(items: T[]) {
  return items.filter((item) => item.media_type !== "person" && item.adult !== true);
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

export interface DiscoverOptions {
  page?: number;
  genre?: string;
  sort?: string;
  year?: string;
  language?: string;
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

export function getMediaDetails(type: MediaType, id: number | string) {
  return tmdb<MediaDetails>(`/${type}/${id}`, {
    append_to_response: "credits,videos,similar,recommendations",
  });
}
