"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, Play, Trash2 } from "lucide-react";
import { posterUrl } from "@/lib/tmdb-shared";
import { readDownloads, removeDownload, type LibraryEntry } from "@/lib/library";

function savedLabel(timestamp: number) {
  const days = Math.floor((Date.now() - timestamp) / 86_400_000);
  if (days <= 0) return "Saved today";
  if (days === 1) return "Saved yesterday";
  if (days < 7) return `Saved ${days} days ago`;
  return `Saved ${Math.floor(days / 7)} week${days < 14 ? "" : "s"} ago`;
}

export function DownloadsView() {
  const [entries, setEntries] = useState<LibraryEntry[] | null>(null);

  useEffect(() => {
    setEntries(readDownloads());
  }, []);

  function remove(entry: LibraryEntry) {
    removeDownload(entry.type, entry.id);
    setEntries(readDownloads());
  }

  return (
    <div className="page-pad pb-12 library-page">
      <header>
        <p className="page-eyebrow">Your library</p>
        <h1 className="page-title">Downloads</h1>
        <p className="page-desc">Titles you saved for offline watching live here.</p>
      </header>

      {entries === null ? (
        <div className="library-skeleton" aria-hidden>
          <span />
          <span />
          <span />
        </div>
      ) : entries.length ? (
        <>
          <p className="library-count">
            {entries.length} {entries.length === 1 ? "download" : "downloads"}
          </p>
          <ul className="library-list">
            {entries.map((entry) => {
              const poster = posterUrl(entry.posterPath, "w185");
              return (
              <li key={`${entry.type}-${entry.id}`} className="library-row">
                <Link href={`/title/${entry.type}/${entry.id}/trailer`} className="library-row-main">
                  <span className="library-row-poster">
                    {poster ? (
                      <Image src={poster} alt="" fill sizes="54px" className="object-cover" />
                    ) : (
                      <span aria-hidden>{entry.title.slice(0, 1)}</span>
                    )}
                  </span>
                  <span className="library-row-info">
                    <span className="library-row-title">{entry.title}</span>
                    <span className="library-row-meta">
                      {entry.type === "movie" ? "Movie" : "Series"}
                      {entry.year ? ` · ${entry.year}` : ""}
                      {` · ${savedLabel(entry.savedAt)}`}
                    </span>
                  </span>
                </Link>
                <Link
                  href={`/title/${entry.type}/${entry.id}/trailer`}
                  className="library-play"
                  aria-label={`Watch ${entry.title}`}
                >
                  <Play aria-hidden />
                </Link>
                <button
                  type="button"
                  className="library-remove"
                  aria-label={`Remove ${entry.title} from downloads`}
                  onClick={() => remove(entry)}
                >
                  <Trash2 aria-hidden />
                </button>
              </li>
              );
            })}
          </ul>
        </>
      ) : (
        <div className="library-empty">
          <span className="library-empty-icon" aria-hidden>
            <Download />
          </span>
          <h2>No downloads yet</h2>
          <p>Open any title and tap Download to keep it in your offline list.</p>
          <Link href="/movies" className="library-cta">Browse movies</Link>
        </div>
      )}
    </div>
  );
}
