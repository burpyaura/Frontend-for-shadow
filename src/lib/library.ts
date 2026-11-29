import type { MediaType } from "@/lib/tmdb-shared";

export type LibraryEntry = {
  id: number;
  type: MediaType;
  title: string;
  posterPath: string | null;
  year: string;
  rating: number;
  savedAt: number;
};

export type ProfileInfo = { name: string };

const DOWNLOADS_KEY = "shadowplay:downloads";
const PROFILE_KEY = "shadowplay:profile";
const LIKED_PREFIX = "shadowplay:liked:";
const LIKED_META_PREFIX = "shadowplay:liked-meta:";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

export function readDownloads(): LibraryEntry[] {
  return readJson<LibraryEntry[]>(DOWNLOADS_KEY, []).filter(
    (entry) => entry && typeof entry.id === "number" && (entry.type === "movie" || entry.type === "tv"),
  );
}

export function isDownloaded(type: MediaType, id: number) {
  return readDownloads().some((entry) => entry.type === type && entry.id === id);
}

export function addDownload(entry: LibraryEntry) {
  const current = readDownloads().filter(
    (item) => !(item.type === entry.type && item.id === entry.id),
  );
  writeJson(DOWNLOADS_KEY, [entry, ...current]);
}

export function removeDownload(type: MediaType, id: number) {
  writeJson(
    DOWNLOADS_KEY,
    readDownloads().filter((entry) => !(entry.type === type && entry.id === id)),
  );
}

export function toggleDownload(entry: LibraryEntry) {
  const already = isDownloaded(entry.type, entry.id);
  if (already) removeDownload(entry.type, entry.id);
  else addDownload(entry);
  return !already;
}

export function readProfile(): ProfileInfo {
  return readJson<ProfileInfo>(PROFILE_KEY, { name: "" });
}

export function saveProfile(profile: ProfileInfo) {
  writeJson(PROFILE_KEY, profile);
}

export function readLiked(): { type: MediaType; id: number; title: string; posterPath: string | null }[] {
  const liked: { type: MediaType; id: number; title: string; posterPath: string | null }[] = [];
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key?.startsWith(LIKED_PREFIX) || localStorage.getItem(key) !== "true") continue;
      const [type, id] = key.slice(LIKED_PREFIX.length).split(":");
      if ((type !== "movie" && type !== "tv") || !id) continue;
      const meta = readJson<{ title?: string; posterPath?: string | null }>(
        `${LIKED_META_PREFIX}${type}:${id}`,
        {},
      );
      liked.push({
        type,
        id: Number(id),
        title: meta.title?.trim() || "Saved title",
        posterPath: meta.posterPath ?? null,
      });
    }
  } catch {
    return liked;
  }
  return liked;
}

export function saveLikedMeta(type: MediaType, id: number, meta: { title: string; posterPath: string | null }) {
  writeJson(`${LIKED_META_PREFIX}${type}:${id}`, meta);
}

export function clearLiked(type: MediaType, id: number) {
  try {
    localStorage.removeItem(`${LIKED_PREFIX}${type}:${id}`);
    localStorage.removeItem(`${LIKED_META_PREFIX}${type}:${id}`);
  } catch {
    /* storage unavailable */
  }
}

export function clearLibrary() {
  try {
    localStorage.removeItem(DOWNLOADS_KEY);
    localStorage.removeItem(PROFILE_KEY);
    const keys: string[] = [];
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key?.startsWith(LIKED_PREFIX) || key?.startsWith(LIKED_META_PREFIX)) keys.push(key);
    }
    keys.forEach((key) => localStorage.removeItem(key));
  } catch {
    /* storage unavailable */
  }
}
