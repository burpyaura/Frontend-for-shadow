"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Trash2, X } from "lucide-react";
import { posterUrl } from "@/lib/tmdb-shared";
import {
  clearRecentlyViewed,
  readRecentlyViewed,
  removeRecentlyViewed,
  type RecentEntry,
  useSettings,
} from "@/lib/library";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "movie", label: "Movies" },
  { value: "tv", label: "Series" },
] as const;

type Filter = (typeof FILTERS)[number]["value"];

function viewedLabel(timestamp: number) {
  if (!timestamp) return "recently";
  const minutes = Math.floor((Date.now() - timestamp) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function RecentPoster({ src, title }: { src: string | null; title: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="recent-row-poster">
      <span className="recent-row-initial" aria-hidden>
        {title.slice(0, 1)}
      </span>
      {src && !failed ? (
        <Image
          src={src}
          alt=""
          fill
          sizes="54px"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : null}
    </span>
  );
}

export function RecentlyViewed() {
  const settings = useSettings();
  const [history, setHistory] = useState<RecentEntry[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setHistory(readRecentlyViewed());
    setReady(true);
  }, []);

  const visible = useMemo(
    () => history.filter((entry) => filter === "all" || entry.type === filter),
    [filter, history],
  );

  return (
    <div className="page-pad recent-page">
      <header className="recent-header">
        <div>
          <h1 className="page-title">Recently viewed</h1>
        </div>
        {history.length ? (
          <button
            type="button"
            className="recent-clear"
            onClick={() => {
              clearRecentlyViewed();
              setHistory([]);
            }}
          >
            <Trash2 aria-hidden />
            Clear
          </button>
        ) : null}
      </header>

      {history.length ? (
        <div className="chip-row recent-chips">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={`chip${filter === value ? " is-active" : ""}`}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

      {visible.length ? (
        <section className="recent-list" aria-label="Recently viewed titles">
          {visible.map(({ id, type, title, posterPath, year, viewedAt }) => (
            <div className="recent-row" key={`${type}-${id}`}>
              <Link
                href={`/title/${type}/${id}/trailer`}
                className="recent-row-main"
              >
                <RecentPoster src={posterUrl(posterPath, settings?.dataSaver ? "w92" : "w185")} title={title} />
                <span className="recent-row-info">
                  <span className="recent-row-title">{title}</span>
                  <span className="recent-row-meta">
                    {type === "movie" ? "Movie" : "Series"}
                    {year ? ` · ${year}` : ""} · {viewedLabel(viewedAt)}
                  </span>
                </span>
              </Link>
              <button
                type="button"
                className="recent-remove"
                aria-label={`Remove ${title}`}
                onClick={() => {
                  removeRecentlyViewed(type, id);
                  setHistory(readRecentlyViewed());
                }}
              >
                <X aria-hidden />
              </button>
            </div>
          ))}
        </section>
      ) : (
        <p className="recent-empty">
          {!ready
            ? "Loading your history…"
            : history.length
              ? "Nothing under this filter."
              : "No recently viewed titles yet."}
        </p>
      )}
    </div>
  );
}
