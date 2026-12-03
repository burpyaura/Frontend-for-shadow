"use client";

import { useSyncExternalStore } from "react";
import type { MediaType } from "@/lib/tmdb-shared";

export type LibraryEntry = {
  id: number; type: MediaType; title: string; posterPath: string | null;
  year: string; rating: number; savedAt: number;
};
export type LikedEntry = { type: MediaType; id: number; title: string; posterPath: string | null };
export type RecentEntry = {
  id: number; type: MediaType; title: string; posterPath: string | null; year: string; viewedAt: number;
};
export type LibrarySettings = {
  displayName: string;
  theme: "light" | "dark" | "system";
  autoplayTrailers: boolean;
  dataSaver: boolean;
};

const DOWNLOADS_KEY = "shadowplay:downloads:v2";
const LIKED_KEY = "shadowplay:liked:v2";
const HISTORY_KEY = "shadowplay:history:v2";
const SETTINGS_KEY = "shadowplay:settings:v2";
const RECENT_LIMIT = 50;
const CHANGE_EVENT = "shadowplay:library-change";
const DEFAULT_SETTINGS: LibrarySettings = {
  displayName: "Guest", theme: "light", autoplayTrailers: true, dataSaver: false,
};

type StoreKind = "downloads" | "liked" | "history" | "settings";
type StoreValue = LibraryEntry[] | LikedEntry[] | RecentEntry[] | LibrarySettings;
const keys: Record<StoreKind, string> = {
  downloads: DOWNLOADS_KEY, liked: LIKED_KEY, history: HISTORY_KEY, settings: SETTINGS_KEY,
};
const snapshots = new Map<StoreKind, StoreValue | null>();
const serverSnapshots: Record<StoreKind, null> = { downloads: null, liked: null, history: null, settings: null };
const listeners = new Map<StoreKind, Set<() => void>>();
let browserEventsRegistered = false;

function isMediaType(value: unknown): value is MediaType { return value === "movie" || value === "tv"; }
function parse<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; }
  catch { return fallback; }
}
function normalizeLiked(value: unknown): LikedEntry[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return value.flatMap((raw) => {
    if (!raw || typeof raw !== "object") return [];
    const entry = raw as Partial<LikedEntry>;
    if (!isMediaType(entry.type) || typeof entry.id !== "number") return [];
    const id = `${entry.type}-${entry.id}`;
    if (seen.has(id)) return [];
    seen.add(id);
    return [{ type: entry.type, id: entry.id, title: entry.title?.trim() || "Saved title", posterPath: entry.posterPath ?? null }];
  });
}
function migrateLiked(): LikedEntry[] {
  try {
    const migrated = localStorage.getItem("shadowplay:liked-migrated-v1") === "1";
    if (migrated) return [];
    const old = normalizeLiked(parse<unknown>("shadowplay:liked", []));
    const legacy: LikedEntry[] = [];
    const remove: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (key.startsWith("shadowplay:liked-meta:")) { remove.push(key); continue; }
      if (!key.startsWith("shadowplay:liked:") || key === "shadowplay:liked-migrated-v1") continue;
      remove.push(key);
      if (localStorage.getItem(key) !== "true") continue;
      const [type, rawId] = key.slice("shadowplay:liked:".length).split(":");
      if (!isMediaType(type) || !rawId) continue;
      const meta = parse<{ title?: string; posterPath?: string | null }>(`shadowplay:liked-meta:${type}:${rawId}`, {});
      legacy.push({ type, id: Number(rawId), title: meta.title?.trim() || "Saved title", posterPath: meta.posterPath ?? null });
    }
    remove.forEach((key) => localStorage.removeItem(key));
    localStorage.setItem("shadowplay:liked-migrated-v1", "1");
    return [...old, ...legacy];
  } catch { return []; }
}
function load(kind: StoreKind): StoreValue {
  if (kind === "settings") {
    const value = parse<Partial<LibrarySettings>>(SETTINGS_KEY, {});
    return { ...DEFAULT_SETTINGS, ...value, displayName: value.displayName?.trim() || "Guest" };
  }
  if (kind === "liked") {
    const stored = normalizeLiked(parse<unknown>(LIKED_KEY, []));
    const legacy = migrateLiked();
    const merged = normalizeLiked([...stored, ...legacy]);
    if (legacy.length) localStorage.setItem(LIKED_KEY, JSON.stringify(merged));
    return merged;
  }
  if (kind === "downloads") {
    const stored = parse<unknown>(DOWNLOADS_KEY, []);
    const old = Array.isArray(stored) ? stored : [];
    const legacy = parse<unknown>("shadowplay:downloads", []);
    const entries = [...old, ...(Array.isArray(legacy) ? legacy : [])].filter((entry): entry is LibraryEntry =>
      Boolean(entry && typeof entry === "object" && typeof (entry as LibraryEntry).id === "number" && isMediaType((entry as LibraryEntry).type)),
    );
    if (!localStorage.getItem(DOWNLOADS_KEY)) {
      try { localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(entries)); localStorage.removeItem("shadowplay:downloads"); } catch { /* storage unavailable */ }
    }
    return entries;
  }
  const currentHistory = localStorage.getItem(HISTORY_KEY);
  const entries = currentHistory ? parse<unknown>(HISTORY_KEY, []) : parse<unknown>("shadowplay:recently-viewed", []);
  if (!Array.isArray(entries)) return [];
  const normalized = entries.filter((entry): entry is RecentEntry =>
    Boolean(entry && typeof entry === "object" && typeof (entry as RecentEntry).id === "number" && isMediaType((entry as RecentEntry).type)),
  ).sort((a, b) => b.viewedAt - a.viewedAt).slice(0, RECENT_LIMIT);
  if (!currentHistory) {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(normalized)); localStorage.removeItem("shadowplay:recently-viewed"); } catch { /* storage unavailable */ }
  }
  return normalized;
}
function emit(kind?: StoreKind) {
  if (kind) snapshots.delete(kind); else snapshots.clear();
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: kind }));
}
function persist(kind: StoreKind, value: StoreValue) {
  try { localStorage.setItem(keys[kind], JSON.stringify(value)); } catch { /* storage unavailable */ }
  snapshots.set(kind, value);
  emit(kind);
}
function registerBrowserEvents() {
  if (browserEventsRegistered || typeof window === "undefined") return;
  browserEventsRegistered = true;
  window.addEventListener("storage", (event) => {
    const kind = (Object.keys(keys) as StoreKind[]).find((item) => keys[item] === event.key);
    if (kind) emit(kind);
  });
  window.addEventListener(CHANGE_EVENT, (event) => {
    const kind = (event as CustomEvent<StoreKind | undefined>).detail;
    if (kind) snapshots.delete(kind);
    else snapshots.clear();
    for (const [key, subscribers] of listeners) if (!kind || kind === key) subscribers.forEach((listener) => listener());
  });
}
function subscribe(kind: StoreKind, listener: () => void) {
  registerBrowserEvents();
  const set = listeners.get(kind) ?? new Set<() => void>();
  set.add(listener); listeners.set(kind, set);
  return () => { set.delete(listener); };
}
function getSnapshot<T extends StoreValue>(kind: StoreKind): T {
  if (!snapshots.has(kind)) snapshots.set(kind, load(kind));
  return snapshots.get(kind) as T;
}
function useStore<T extends StoreValue>(kind: StoreKind): T | null {
  return useSyncExternalStore(
    (listener) => subscribe(kind, listener),
    () => getSnapshot<T>(kind),
    () => serverSnapshots[kind],
  );
}
export function useDownloads() { return useStore<LibraryEntry[]>("downloads"); }
export function useLiked() { return useStore<LikedEntry[]>("liked"); }
export function useHistory() { return useStore<RecentEntry[]>("history"); }
export function useSettings() { return useStore<LibrarySettings>("settings"); }

export function readDownloads() { return getSnapshot<LibraryEntry[]>("downloads"); }
export function readLiked() { return getSnapshot<LikedEntry[]>("liked"); }
export function readRecentlyViewed() { return getSnapshot<RecentEntry[]>("history"); }
export function readSettings() { return getSnapshot<LibrarySettings>("settings"); }
export function isDownloaded(type: MediaType, id: number) { return readDownloads().some((entry) => entry.type === type && entry.id === id); }
export function isLiked(type: MediaType, id: number) { return readLiked().some((entry) => entry.type === type && entry.id === id); }
export function addDownload(entry: LibraryEntry) { persist("downloads", [entry, ...readDownloads().filter((item) => item.type !== entry.type || item.id !== entry.id)]); }
export function removeDownload(type: MediaType, id: number) { persist("downloads", readDownloads().filter((entry) => entry.type !== type || entry.id !== id)); }
export function clearDownloads() { persist("downloads", []); }
export function toggleDownload(entry: LibraryEntry) { const next = !isDownloaded(entry.type, entry.id); next ? addDownload(entry) : removeDownload(entry.type, entry.id); return next; }
export function setLiked(entry: LikedEntry, liked: boolean) {
  const next = readLiked().filter((item) => item.type !== entry.type || item.id !== entry.id);
  if (liked) next.unshift(entry);
  persist("liked", next);
}
export function clearLiked(type?: MediaType, id?: number) {
  persist("liked", type === undefined ? [] : readLiked().filter((entry) => entry.type !== type || entry.id !== id));
}
export function addRecentlyViewed(entry: Omit<RecentEntry, "viewedAt">) {
  persist("history", [{ ...entry, viewedAt: Date.now() }, ...readRecentlyViewed().filter((item) => item.type !== entry.type || item.id !== entry.id)].slice(0, RECENT_LIMIT));
}
export function removeRecentlyViewed(type: MediaType, id: number) { persist("history", readRecentlyViewed().filter((entry) => entry.type !== type || entry.id !== id)); }
export function clearRecentlyViewed() { persist("history", []); }
export function updateSettings(update: Partial<LibrarySettings>) { persist("settings", { ...readSettings(), ...update }); }
export function resetLibrary() {
  persist("downloads", []); persist("liked", []); persist("history", []);
  persist("settings", { ...DEFAULT_SETTINGS });
  try {
    localStorage.removeItem("shadowplay:downloads");
    localStorage.removeItem("shadowplay:recently-viewed");
    localStorage.removeItem("shadowplay:profile");
  } catch { /* storage unavailable */ }
}
