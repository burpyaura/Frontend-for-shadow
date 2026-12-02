"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ChevronRight,
  Clock3,
  Download,
  Heart,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { posterUrl } from "@/lib/tmdb-shared";
import {
  clearLiked,
  clearLibrary,
  readDownloads,
  readLiked,
  readProfile,
  saveProfile,
} from "@/lib/library";

type LikedEntry = ReturnType<typeof readLiked>[number];

function initials(name: string) {
  const clean = name.trim();
  if (!clean) return "";
  return clean
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function ProfileView() {
  const [name, setName] = useState("");
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const [downloadsCount, setDownloadsCount] = useState(0);
  const [liked, setLiked] = useState<LikedEntry[]>([]);
  const [ready, setReady] = useState(false);

  function refresh() {
    const profile = readProfile();
    setName(profile.name);
    setDraft(profile.name);
    setDownloadsCount(readDownloads().length);
    setLiked(readLiked());
  }

  useEffect(() => {
    refresh();
    setReady(true);
  }, []);

  function saveName() {
    const next = draft.trim().slice(0, 40);
    saveProfile({ name: next });
    setName(next);
    setEditing(false);
    toast.success(next ? "Profile name updated." : "Profile name cleared.");
  }

  function removeLike(entry: LikedEntry) {
    clearLiked(entry.type, entry.id);
    setLiked(readLiked());
    toast.success(`Removed ${entry.title} from liked titles.`);
  }

  function resetAll() {
    clearLibrary();
    refresh();
    setEditing(false);
    toast.success("Local profile data cleared.");
  }

  return (
    <div className="profile-page">
      <header className="profile-banner">
        <span className="profile-banner-glow" aria-hidden />
        <span className="profile-avatar" aria-hidden>
          {initials(name) || "?"}
        </span>

        <div className="profile-identity">
          {editing ? (
            <form
              className="profile-name-form"
              onSubmit={(event) => {
                event.preventDefault();
                saveName();
              }}
            >
              <input
                type="text"
                value={draft}
                maxLength={40}
                autoFocus
                placeholder="Your name"
                aria-label="Profile name"
                onChange={(event) => setDraft(event.target.value)}
              />
              <button type="submit" className="profile-name-save">Save</button>
            </form>
          ) : (
            <div className="profile-name-row">
              <h1 className="profile-name">{name || "Your profile"}</h1>
              <button
                type="button"
                className="profile-edit"
                aria-label="Edit profile name"
                onClick={() => setEditing(true)}
              >
                <Pencil aria-hidden />
              </button>
            </div>
          )}
          <p className="profile-sub">
            {name ? "Watching on this device" : "Tap the pencil to add a name"}
          </p>
        </div>
      </header>

      <nav className="profile-quick" aria-label="Library shortcuts">
        <Link href="/downloads" className="profile-quick-link">
          <Download aria-hidden />
          <span className="profile-quick-value">{ready ? downloadsCount : "—"}</span>
          <span className="profile-quick-label">Saved</span>
        </Link>
        <a href="#liked" className="profile-quick-link">
          <Heart aria-hidden />
          <span className="profile-quick-value">{ready ? liked.length : "—"}</span>
          <span className="profile-quick-label">Liked</span>
        </a>
        <Link href="/trending?window=day" className="profile-quick-link">
          <Clock3 aria-hidden />
          <span className="profile-quick-label profile-quick-label--single">Recently viewed</span>
        </Link>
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

      <section className="profile-block" aria-labelledby="profile-account-title">
        <div className="profile-block-head">
          <h2 id="profile-account-title">Account</h2>
        </div>

        <ul className="profile-menu">
          <li>
            <Link href="/downloads" className="profile-menu-row">
              <Download className="profile-menu-icon" aria-hidden />
              <span className="profile-menu-label">Downloads</span>
              <span className="profile-menu-value">{ready ? downloadsCount : "—"}</span>
              <ChevronRight className="profile-menu-chevron" aria-hidden />
            </Link>
          </li>
          <li>
            <Link href="/trending?window=day" className="profile-menu-row">
              <Clock3 className="profile-menu-icon" aria-hidden />
              <span className="profile-menu-label">Recently viewed</span>
              <ChevronRight className="profile-menu-chevron" aria-hidden />
            </Link>
          </li>
          <li>
            <button type="button" className="profile-menu-row is-danger" onClick={resetAll}>
              <Trash2 className="profile-menu-icon" aria-hidden />
              <span className="profile-menu-label">Clear local data</span>
              <ChevronRight className="profile-menu-chevron" aria-hidden />
            </button>
          </li>
        </ul>

        <p className="profile-note">Your profile, downloads and likes stay on this device.</p>
      </section>
    </div>
  );
}
