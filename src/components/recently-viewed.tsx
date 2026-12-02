"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Trash2, X } from "lucide-react";
import { posterUrl, type MediaItem, type MediaType } from "@/lib/tmdb-shared";

type RecentEntry = { item: MediaItem; type: MediaType; viewed: string };

const FILTERS = [
  { value: "all", label: "All" },
  { value: "movie", label: "Movies" },
  { value: "tv", label: "Series" },
] as const;

type Filter = (typeof FILTERS)[number]["value"];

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
  const [history, setHistory] = useState<RecentEntry[]>([]);
  const [filter, setFilter] = useState<Filter>("all");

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
          <button type="button" className="recent-clear" onClick={() => setHistory([])}>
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
          {visible.map(({ item, type, viewed }) => {
            const title = item.title || item.name || "Untitled";
            const year = (item.release_date || item.first_air_date || "").slice(0, 4);

            return (
              <div className="recent-row" key={item.id}>
                <Link href={`/title/${type}/${item.id}/trailer`} className="recent-row-main">
                  <RecentPoster src={posterUrl(item.poster_path)} title={title} />
                  <span className="recent-row-info">
                    <span className="recent-row-title">{title}</span>
                    <span className="recent-row-meta">
                      {type === "movie" ? "Movie" : "Series"}
                      {year ? ` · ${year}` : ""} · {viewed}
                    </span>
                  </span>
                </Link>
                <button
                  type="button"
                  className="recent-remove"
                  aria-label={`Remove ${title}`}
                  onClick={() =>
                    setHistory((current) =>
                      current.filter((entry) => entry.item.id !== item.id),
                    )
                  }
                >
                  <X aria-hidden />
                </button>
              </div>
            );
          })}
        </section>
      ) : (
        <p className="recent-empty">
          {history.length
            ? "Nothing under this filter."
            : "No recently viewed titles yet."}
        </p>
      )}
    </div>
  );
}
