"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, Heart, Moon, Sun, X } from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { posterUrl } from "@/lib/tmdb-shared";
import {
  clearLiked,
  readDownloads,
  readLiked,
} from "@/lib/library";

type LikedEntry = ReturnType<typeof readLiked>[number];

export function ProfileView() {
  const [downloadsCount, setDownloadsCount] = useState(0);
  const [liked, setLiked] = useState<LikedEntry[]>([]);
  const [ready, setReady] = useState(false);
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  function refresh() {
    setDownloadsCount(readDownloads().length);
    setLiked(readLiked());
  }

  useEffect(() => {
    try {
      window.localStorage.removeItem("shadowplay:profile");
    } catch {}
    refresh();
    setReady(true);
  }, []);

  function removeLike(entry: LikedEntry) {
    clearLiked(entry.type, entry.id);
    setLiked(readLiked());
    toast.success(`Removed ${entry.title} from liked titles.`);
  }

  return (
    <div className="profile-page">
      <header className="profile-heading">
        <p className="page-eyebrow">Downloads, likes & appearance</p>
        <h1 className="page-title">Library</h1>
      </header>

      <nav className="profile-quick" aria-label="Library shortcuts">
        <Link href="/downloads" className="profile-quick-link">
          <Download aria-hidden />
          <span className="profile-quick-value">{ready ? downloadsCount : "—"}</span>
          <span className="profile-quick-label">Downloads</span>
        </Link>
        <button
          type="button"
          className="profile-quick-link"
          onClick={() =>
            document
              .getElementById("liked")
              ?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
        >
          <Heart aria-hidden />
          <span className="profile-quick-value">{ready ? liked.length : "—"}</span>
          <span className="profile-quick-label">Liked</span>
        </button>
      </nav>

      <section className="profile-block" id="liked" aria-labelledby="profile-liked-title">
        <div className="profile-block-head">
          <h2 id="profile-liked-title">Liked titles</h2>
          {liked.length ? (
            <span className="profile-block-count">{liked.length}</span>
          ) : null}
        </div>

        {!ready ? (
          <div className="profile-row-skeleton" aria-hidden>
            <span />
            <span />
            <span />
          </div>
        ) : liked.length ? (
          <ul className="profile-tiles">
            {liked.map((entry, index) => {
              const poster = posterUrl(entry.posterPath, "w342");
              return (
                <li
                  key={`${entry.type}-${entry.id}`}
                  className="profile-tile"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  <Link href={`/title/${entry.type}/${entry.id}/trailer`} className="profile-tile-link">
                    <span className="poster">
                      {poster ? (
                        <Image src={poster} alt={entry.title} fill sizes="132px" className="object-cover" />
                      ) : (
                        <span className="poster-fallback">{entry.title}</span>
                      )}
                    </span>
                    <span className="card-info">
                      <span className="card-title">{entry.title}</span>
                      <span className="card-meta">{entry.type === "movie" ? "Movie" : "Series"}</span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    className="profile-tile-remove"
                    aria-label={`Remove ${entry.title} from liked titles`}
                    onClick={() => removeLike(entry)}
                  >
                    <X aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="profile-hint">
            <p>Nothing liked yet. Tap the heart on any title to keep it here.</p>
            <Link href="/movies">Browse movies</Link>
          </div>
        )}
      </section>

      <section className="profile-block" aria-labelledby="profile-appearance-title">
        <div className="profile-block-head">
          <h2 id="profile-appearance-title">Appearance</h2>
        </div>
        <button
          type="button"
          className="profile-theme-toggle"
          role="switch"
          aria-checked={isDark}
          onClick={() => setTheme(isDark ? "light" : "dark")}
        >
          <span className="profile-theme-icon" aria-hidden>
            {isDark ? <Moon /> : <Sun />}
          </span>
          <span className="profile-theme-copy">
            <span className="profile-theme-label">Dark mode</span>
            <span className="profile-theme-state">{isDark ? "On" : "Off"}</span>
          </span>
          <span className={`profile-theme-switch${isDark ? " is-on" : ""}`} aria-hidden>
            <span />
          </span>
        </button>
      </section>
    </div>
  );
}
