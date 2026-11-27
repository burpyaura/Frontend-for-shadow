"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { MediaCard } from "@/components/media-card";
import { cleanResults, type MediaItem, type Paged } from "@/lib/tmdb-shared";

export function InfiniteSeriesGrid({
  initialPage,
  initialResults,
  initialTotalPages,
  sort,
}: {
  initialPage: number;
  initialResults: MediaItem[];
  initialTotalPages: number;
  sort: string;
}) {
  const [items, setItems] = useState(() => cleanResults(initialResults));
  const [nextPage, setNextPage] = useState(initialPage + 1);
  const [hasMore, setHasMore] = useState(initialPage < Math.min(initialTotalPages, 500));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;
    loadingRef.current = true;
    setLoading(true);
    setError(false);

    try {
      const params = new URLSearchParams({ page: String(nextPage), sort });
      const response = await fetch(`/api/tv?${params.toString()}`);
      if (!response.ok) throw new Error("Unable to load series");

      const data = (await response.json()) as Paged<MediaItem>;
      const results = cleanResults(data.results ?? []);
      setItems((current) => {
        const knownIds = new Set(current.map((item) => item.id));
        return [...current, ...results.filter((item) => !knownIds.has(item.id))];
      });
      setNextPage(data.page + 1);
      setHasMore(results.length > 0 && data.page < Math.min(data.total_pages, 500));
    } catch {
      setError(true);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [hasMore, nextPage, sort]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loading || error) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void loadMore();
      },
      { rootMargin: "500px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [error, hasMore, loadMore, loading]);

  if (!items.length) {
    return <p className="no-results infinite-status">Nothing found here yet.</p>;
  }

  return (
    <>
      <div className="grid-posters">
        {items.map((item) => (
          <MediaCard
            key={`tv-${item.id}`}
            item={item}
            type="tv"
            sizes="(max-width: 430px) 46vw, 200px"
          />
        ))}
      </div>

      {hasMore ? (
        <div ref={sentinelRef} className="infinite-status" aria-live="polite">
          {loading ? (
            <span className="infinite-message">
              <LoaderCircle className="size-4 animate-spin" aria-hidden />
              Loading more series...
            </span>
          ) : error ? (
            <button type="button" className="infinite-retry" onClick={() => void loadMore()}>
              Could not load more series. Tap to retry.
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
