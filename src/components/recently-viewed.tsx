"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, Clock3, Film, ListFilter, Trash2, Tv, X } from "lucide-react";
import { posterUrl, type MediaItem, type MediaType } from "@/lib/tmdb-shared";

type RecentItem = {
  item: MediaItem;
  type: MediaType;
  viewed: string;
  note: string;
};

const DEMO_HISTORY: RecentItem[] = [
  {
    item: {
      id: 693134,
      media_type: "movie",
      title: "Dune: Part Two",
      overview: "",
      poster_path: "/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
      backdrop_path: null,
      vote_average: 8.2,
      vote_count: 0,
      release_date: "2024-02-27",
    },
    type: "movie",
    viewed: "18 min ago",
    note: "Opened the details page",
  },
  {
    item: {
      id: 95396,
      media_type: "tv",
      name: "Severance",
      overview: "",
      poster_path: "/lFf6LLrQjYldcZItzOkGmMMigP7.jpg",
      backdrop_path: null,
      vote_average: 8.4,
      vote_count: 0,
      first_air_date: "2022-02-18",
    },
    type: "tv",
    viewed: "Yesterday",
    note: "Opened the details page",
  },
  {
    item: {
      id: 872585,
      media_type: "movie",
      title: "Oppenheimer",
      overview: "",
      poster_path: "/ptpr0kGAckfQkJeJIt8st5dglvd.jpg",
      backdrop_path: null,
      vote_average: 8.1,
      vote_count: 0,
      release_date: "2023-07-19",
    },
    type: "movie",
    viewed: "2 days ago",
    note: "Trailer played",
  },
  {
    item: {
      id: 94605,
      media_type: "tv",
      name: "Arcane",
      overview: "",
      poster_path: "/fqldf2t8ztc9aiwn3k6mlX3tvRT.jpg",
      backdrop_path: null,
      vote_average: 8.7,
      vote_count: 0,
      first_air_date: "2021-11-06",
    },
    type: "tv",
    viewed: "4 days ago",
    note: "Opened the details page",
  },
  {
    item: {
      id: 414906,
      media_type: "movie",
      title: "The Batman",
      overview: "",
      poster_path: "/74xTEgt7R36Fpooo50r9T25onhq.jpg",
      backdrop_path: null,
      vote_average: 7.7,
      vote_count: 0,
      release_date: "2022-03-01",
    },
    type: "movie",
    viewed: "Last week",
    note: "Opened the details page",
  },
  {
    item: {
      id: 110316,
      media_type: "tv",
      name: "Blue Eye Samurai",
      overview: "",
      poster_path: "/9xY4W7bR2v3w3c5s8c0V7RjQeY6.jpg",
      backdrop_path: null,
      vote_average: 8.5,
      vote_count: 0,
      first_air_date: "2023-11-03",
    },
    type: "tv",
    viewed: "Last week",
    note: "Trailer played",
  },
];

type Filter = "all" | MediaType;

export function RecentlyViewed() {
  const [history, setHistory] = useState(DEMO_HISTORY);
  const [filter, setFilter] = useState<Filter>("all");
  const visibleHistory = useMemo(
    () => history.filter(({ type }) => filter === "all" || type === filter),
    [filter, history],
  );
  const movieCount = history.filter(({ type }) => type === "movie").length;
  const seriesCount = history.length - movieCount;

  function removeItem(id: number) {
    setHistory((current) => current.filter(({ item }) => item.id !== id));
  }

  return (
    <div className="page-pad recent-page">
      <header className="recent-header">
        <div className="recent-heading-copy">
          <p className="page-eyebrow">Your personal rewind</p>
          <h1 className="page-title">Recently viewed</h1>
          <p className="page-desc">
            Your latest visits, all in one place. Pick a title to jump back in.
          </p>
        </div>
        <span className="recent-header-mark" aria-hidden>
          <Clock3 />
        </span>
      </header>

      <section className="recent-summary" aria-label="History summary">
        <div className="recent-summary-total">
          <span className="recent-summary-icon"><Clock3 aria-hidden /></span>
          <span><strong>{history.length}</strong><small>recent titles</small></span>
        </div>
        <span className="recent-summary-divider" aria-hidden />
        <span className="recent-summary-type"><Film aria-hidden /><strong>{movieCount}</strong><span>Films</span></span>
        <span className="recent-summary-type"><Tv aria-hidden /><strong>{seriesCount}</strong><span>Series</span></span>
      </section>

      <div className="recent-toolbar">
        <div className="recent-filters" role="group" aria-label="Filter history">
          {([
            ["all", "All"],
            ["movie", "Movies"],
            ["tv", "Series"],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`recent-filter${filter === value ? " is-active" : ""}`}
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
            >
              {label}
              <span>{value === "all" ? history.length : value === "movie" ? movieCount : seriesCount}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="recent-clear"
          onClick={() => setHistory([])}
          disabled={history.length === 0}
        >
          <Trash2 aria-hidden />
          <span>Clear history</span>
        </button>
      </div>

      {visibleHistory.length ? (
        <section className="recent-list" aria-label="Recently viewed titles">
          {visibleHistory.map(({ item, type, viewed, note }, index) => {
            const title = item.title || item.name || "Untitled";
            const href = `/title/${type}/${item.id}`;
            const poster = posterUrl(item.poster_path);
            const year = (item.release_date || item.first_air_date || "").slice(0, 4);

            return (
              <article className="recent-card" key={item.id}>
                <Link className="recent-card-poster" href={href} aria-label={`Open ${title}`}>
                  {poster ? <Image src={poster} alt="" fill sizes="76px" className="object-cover" /> : null}
                  <span className="recent-card-index">{String(index + 1).padStart(2, "0")}</span>
                </Link>
                <div className="recent-card-content">
                  <div className="recent-card-topline">
                    <span className="recent-kind">{type === "movie" ? "Film" : "Series"}</span>
                    <span className="recent-viewed"><Clock3 aria-hidden />{viewed}</span>
                  </div>
                  <Link href={href} className="recent-card-title">{title}</Link>
                  <p className="recent-card-meta">
                    {year || "Year unavailable"}<span aria-hidden />{note}
                  </p>
                  <div className="recent-card-actions">
                    <Link href={href} className="recent-open">
                      <span>Open title</span><span aria-hidden>↗</span>
                    </Link>
                    <button
                      type="button"
                      className="recent-remove"
                      aria-label={`Remove ${title} from recent history`}
                      onClick={() => removeItem(item.id)}
                    >
                      <X aria-hidden />
                    </button>
                  </div>
                </div>
                <Check className="recent-card-check" aria-hidden />
              </article>
            );
          })}
        </section>
      ) : (
        <div className="recent-empty">
          <span className="recent-empty-icon"><ListFilter aria-hidden /></span>
          <h2>{history.length ? "Nothing in this filter" : "Your history is clear"}</h2>
          <p>
            {history.length
              ? "Try another category to see your recent titles."
              : "Titles you visit will show up here, ready when you are."}
          </p>
          {history.length ? (
            <button type="button" className="recent-empty-action" onClick={() => setFilter("all")}>
              Show all titles
            </button>
          ) : null}
        </div>
      )}

      <p className="recent-demo-note">Preview mode · sample history shown</p>
    </div>
  );
}
