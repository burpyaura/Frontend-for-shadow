"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Trash2, X } from "lucide-react";
import { posterUrl, type MediaItem, type MediaType } from "@/lib/tmdb-shared";

type RecentEntry = { item: MediaItem; type: MediaType; viewed: string };

const DEMO_HISTORY: RecentEntry[] = [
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
  },
  {
    item: {
      id: 110316,
      media_type: "tv",
      name: "Blue Eye Samurai",
      overview: "",
      poster_path: null,
      backdrop_path: null,
      vote_average: 8.5,
      vote_count: 0,
      first_air_date: "2023-11-03",
    },
    type: "tv",
    viewed: "Last week",
  },
];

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
  const [history, setHistory] = useState(DEMO_HISTORY);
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
          <p className="page-desc">Titles you opened recently.</p>
        </div>
        <button
          type="button"
          className="recent-clear"
          onClick={() => setHistory([])}
          disabled={history.length === 0}
        >
          <Trash2 aria-hidden />
          Clear
        </button>
      </header>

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
            : "Titles you open will show up here."}
        </p>
      )}
    </div>
  );
}
