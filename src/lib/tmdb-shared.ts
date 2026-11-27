const API_BASE = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p";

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
  origin_country?: string[];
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
  episode_run_time?: number[];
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
  production_countries?: { iso_3166_1: string; name: string }[];
  spoken_languages?: { english_name: string; iso_639_1: string; name: string }[];
}

export interface TvSeasonDetails {
  id: number;
  name: string;
  season_number: number;
  episodes: TvEpisode[];
}

export interface TvEpisode {
  id: number;
  name: string;
  overview: string;
  episode_number: number;
  season_number: number;
  air_date: string | null;
  still_path: string | null;
  runtime?: number;
  videos?: { results: Video[] };
}

export interface Paged<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface DiscoverOptions {
  page?: number;
  genre?: string;
  sort?: string;
  year?: string;
  language?: string;
}

export function posterUrl(path: string | null | undefined, size = "w500") {
  return path ? `${IMG_BASE}/${size}${path}` : null;
}

export function backdropUrl(path: string | null | undefined, size = "w1280") {
  return path ? `${IMG_BASE}/${size}${path}` : null;
}

export function profileUrl(path: string | null | undefined, size = "w185") {
  return path ? `${IMG_BASE}/${size}${path}` : null;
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
