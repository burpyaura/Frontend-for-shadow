"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { LoaderCircle } from "lucide-react";
import { MediaCard } from "@/components/media-card";
import { listStorageKey } from "@/lib/list-state";
import {
  cleanResults,
  type MediaItem,
  type MediaType,
  type Paged,
} from "@/lib/tmdb-shared";

const MAX_ITEMS = 400;
const TTL = 30 * 60 * 1000;

type StoredList = {
  items: MediaItem[];
  nextPage: number;
  hasMore: boolean;
  scrollY: number;
  savedAt: number;
};

function readStored(key: string): StoredList | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredList;
    if (!parsed || !Array.isArray(parsed.items)) return null;
    if (typeof parsed.savedAt !== "number" || Date.now() - parsed.savedAt > TTL) {
      sessionStorage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function InfiniteGrid({
  initialPage,
  initialResults,
  initialTotalPages,
  type,
  queryParams,
  storageKey,
}: {
  initialPage: number;
  initialResults: MediaItem[];
  initialTotalPages: number;
  type: MediaType;
  queryParams: string;
  storageKey: string;
}) {
  const initialTotal = Math.min(initialTotalPages, 500);
  const initialItems = cleanResults(initialResults).slice(0, MAX_ITEMS);

  const [items, setItems] = useState<MediaItem[]>(initialItems);
  const [hasMore, setHasMore] = useState(initialPage < initialTotal);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const nextPageRef = useRef(initialPage + 1);
  const totalPagesRef = useRef(initialTotal);
  const hasMoreRef = useRef(initialPage < initialTotal);
  const intersectingRef = useRef(false);
  const itemsRef = useRef<MediaItem[]>(initialItems);
  const controllerRef = useRef<AbortController | null>(null);
  const loadMoreRef = useRef<() => Promise<void>>(async () => {});

  const loadMore = useCallback(async () => {
    if (loadingRef.current) return;
    const page = nextPageRef.current;
    if (page > totalPagesRef.current) {
      hasMoreRef.current = false;
      setHasMore(false);
      return;
    }

    loadingRef.current = true;
    setLoading(true);
    setError(false);

    const controller = new AbortController();
    controllerRef.current = controller;
    let failed = false;

    try {
      const params = new URLSearchParams(queryParams);
      params.set("page", String(page));
      const response = await fetch(`/api/browse?${params.toString()}`, {
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Unable to load more titles");

      const data = (await response.json()) as Paged<MediaItem>;
      const results = cleanResults(data.results ?? []);
      const current = itemsRef.current;
      const knownIds = new Set(current.map((item) => item.id));
      const merged = [...current];
      for (const item of results) {
        if (knownIds.has(item.id)) continue;
        knownIds.add(item.id);
        merged.push(item);
      }
      const capped = merged.slice(0, MAX_ITEMS);
      itemsRef.current = capped;
      setItems(capped);

      const totalPages = Math.min(data.total_pages ?? totalPagesRef.current, 500);
      totalPagesRef.current = totalPages;
      const next = (data.page ?? page) + 1;
      nextPageRef.current = next;

      const more = next <= totalPages && capped.length < MAX_ITEMS;
      hasMoreRef.current = more;
      setHasMore(more);
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        failed = true;
        setError(true);
      }
    } finally {
      controllerRef.current = null;
      loadingRef.current = false;
      setLoading(false);
      if (!failed && intersectingRef.current && hasMoreRef.current) {
        window.setTimeout(() => {
          if (intersectingRef.current && hasMoreRef.current) {
            void loadMoreRef.current();
          }
        }, 0);
      }
    }
  }, [queryParams]);

  useEffect(() => {
    loadMoreRef.current = loadMore;
  }, [loadMore]);

  const save = useCallback(() => {
    const snapshot: StoredList = {
      items: itemsRef.current.slice(0, MAX_ITEMS),
      nextPage: nextPageRef.current,
      hasMore: hasMoreRef.current,
      scrollY: window.scrollY,
      savedAt: Date.now(),
    };
    try {
      sessionStorage.setItem(listStorageKey(storageKey), JSON.stringify(snapshot));
    } catch {
      /* storage unavailable */
    }
  }, [storageKey]);

  useLayoutEffect(() => {
    if (typeof history === "undefined") return;
    const original = history.scrollRestoration;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const stored = readStored(listStorageKey(storageKey));
    if (stored) {
      const restoredItems = stored.items.slice(0, MAX_ITEMS);
      itemsRef.current = restoredItems;
      setItems(restoredItems);
      nextPageRef.current = stored.nextPage;
      hasMoreRef.current = stored.hasMore;
      setHasMore(stored.hasMore);
      requestAnimationFrame(() =>
        window.scrollTo({ top: stored.scrollY, left: 0, behavior: "instant" }),
      );
    }

    return () => {
      if ("scrollRestoration" in history) {
        history.scrollRestoration = original;
      }
    };
  }, [storageKey]);

  useEffect(() => {
    const onPageHide = () => save();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") save();
    };
    window.addEventListener("pagehide", onPageHide);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("visibilitychange", onVisibility);
      save();
      controllerRef.current?.abort();
    };
  }, [save]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        intersectingRef.current = entry.isIntersecting;
        if (entry.isIntersecting) void loadMoreRef.current();
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {items.length ? (
        <div className="grid-posters" onClickCapture={save}>
          {items.map((item) => (
            <MediaCard
              key={`${type}-${item.id}`}
              item={item}
              type={type}
              prefetch={false}
              sizes="(max-width: 430px) 46vw, 200px"
            />
          ))}
        </div>
      ) : null}

      <div ref={sentinelRef} className="infinite-status" aria-live="polite">
        {loading ? (
          <span className="infinite-message">
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
            Loading more titles...
          </span>
        ) : error ? (
          <button
            type="button"
            className="infinite-retry"
            onClick={() => {
              setError(false);
              void loadMoreRef.current();
            }}
          >
            Could not load more titles. Tap to retry.
          </button>
        ) : !hasMore && items.length ? (
          <span className="infinite-message">You&apos;ve reached the end.</span>
        ) : null}
      </div>

      {!items.length && !hasMore && !loading && !error ? (
        <p className="no-results">Nothing found here yet.</p>
      ) : null}
    </>
  );
}
