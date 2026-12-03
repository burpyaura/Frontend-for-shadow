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

export type LikedEntry = {
  type: MediaType;
  id: number;
  title: string;
  posterPath: string | null;
};

export type RecentEntry = {
  id: number;
  type: MediaType;
  title: string;
  posterPath: string | null;
  year: string;
  viewedAt: number;
};

const DOWNLOADS_KEY = "shadowplay:downloads";
const LIKED_KEY = "shadowplay:liked";
const LIKED_MIGRATED_KEY = "shadowplay:liked-migrated-v1";
const LIKED_PREFIX = "shadowplay:liked:";
const LIKED_META_PREFIX = "shadowplay:liked-meta:";
const RECENT_KEY = "shadowplay:recently-viewed";
const RECENT_LIMIT = 50;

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

function isMediaType(value: unknown): value is MediaType {
  return value === "movie" || value === "tv";
}

function normalizeLiked(value: unknown): LikedEntry[] {
  if (!Array.isArray(value)) return [];
  const entries: LikedEntry[] = [];
  const seen = new Set<string>();
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const entry = raw as Partial<LikedEntry>;
    if (!isMediaType(entry.type) || typeof entry.id !== "number") continue;
    const key = `${entry.type}-${entry.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    entries.push({
      type: entry.type,
      id: entry.id,
      title: typeof entry.title === "string" && entry.title.trim() ? entry.title : "Saved title",
      posterPath: typeof entry.posterPath === "string" ? entry.posterPath : null,
    });
  }
  return entries;
}

function migrateLegacyLiked(): LikedEntry[] {
  try {
    if (localStorage.getItem(LIKED_MIGRATED_KEY) === "1") return [];
    const legacy: LikedEntry[] = [];
    const staleKeys: string[] = [];
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key) continue;
      if (key.startsWith(LIKED_META_PREFIX)) {
        staleKeys.push(key);
        continue;
      }
      if (!key.startsWith(LIKED_PREFIX)) continue;
      staleKeys.push(key);
      if (localStorage.getItem(key) !== "true") continue;
      const [type, id] = key.slice(LIKED_PREFIX.length).split(":");
      if (!isMediaType(type) || !id) continue;
      const meta = readJson<{ title?: string; posterPath?: string | null }>(
        `${LIKED_META_PREFIX}${type}:${id}`,
        {},
      );
      legacy.push({
        type,
        id: Number(id),
        title: meta.title?.trim() || "Saved title",
        posterPath: meta.posterPath ?? null,
      });
    }
    for (const key of staleKeys) localStorage.removeItem(key);
    localStorage.setItem(LIKED_MIGRATED_KEY, "1");
    return legacy;
  } catch {
    return [];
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

export function readLiked(): LikedEntry[] {
  const stored = normalizeLiked(readJson<unknown>(LIKED_KEY, []));
  const legacy = migrateLegacyLiked();
  if (!legacy.length) return stored;

  const merged = normalizeLiked([...stored, ...legacy]);
  writeJson(LIKED_KEY, merged);
  return merged;
}

export function isLiked(type: MediaType, id: number) {
  return readLiked().some((entry) => entry.type === type && entry.id === id);
}

export function setLiked(entry: LikedEntry, liked: boolean) {
  const current = readLiked().filter(
    (item) => !(item.type === entry.type && item.id === entry.id),
  );
  if (liked) current.unshift(entry);
  writeJson(LIKED_KEY, current);
}

export function clearLiked(type: MediaType, id: number) {
  const current = readLiked().filter(
    (entry) => !(entry.type === type && entry.id === id),
  );
  writeJson(LIKED_KEY, current);
}

export function readRecentlyViewed(): RecentEntry[] {
  const entries = readJson<unknown[]>(RECENT_KEY, []);
  if (!Array.isArray(entries)) return [];
  const seen = new Set<string>();
  const result: RecentEntry[] = [];
  for (const raw of entries) {
    if (!raw || typeof raw !== "object") continue;
    const entry = raw as Partial<RecentEntry>;
    if (!isMediaType(entry.type) || typeof entry.id !== "number") continue;
    const key = `${entry.type}-${entry.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({
      id: entry.id,
      type: entry.type,
      title: typeof entry.title === "string" && entry.title.trim() ? entry.title : "Untitled",
      posterPath: typeof entry.posterPath === "string" ? entry.posterPath : null,
      year: typeof entry.year === "string" ? entry.year : "",
      viewedAt: typeof entry.viewedAt === "number" ? entry.viewedAt : 0,
    });
  }
  return result.sort((a, b) => b.viewedAt - a.viewedAt).slice(0, RECENT_LIMIT);
}

export function addRecentlyViewed(
  entry: Omit<RecentEntry, "viewedAt">,
) {
  const current = readRecentlyViewed().filter(
    (item) => !(item.type === entry.type && item.id === entry.id),
  );
  writeJson(
    RECENT_KEY,
    [{ ...entry, viewedAt: Date.now() }, ...current].slice(0, RECENT_LIMIT),
  );
}

export function removeRecentlyViewed(type: MediaType, id: number) {
  writeJson(
    RECENT_KEY,
    readRecentlyViewed().filter(
      (entry) => !(entry.type === type && entry.id === id),
    ),
  );
}

export function clearRecentlyViewed() {
  try {
    localStorage.removeItem(RECENT_KEY);
  } catch {
    /* storage unavailable */
  }
}
