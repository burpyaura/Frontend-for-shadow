"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, Heart, Pencil, Trash2 } from "lucide-react";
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
  if (!clean) return "SP";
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
    <div className="page-pad pb-12 library-page profile-page">
      <header>
        <p className="page-eyebrow">Your account</p>
        <h1 className="page-title">Profile</h1>
        <p className="page-desc">Everything is stored on this device only.</p>
      </header>

      <section className="profile-card" aria-label="Profile details">
        <span className="profile-avatar" aria-hidden>{initials(name)}</span>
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
            <p className="profile-name">{name || "Guest viewer"}</p>
          )}
          <p className="profile-sub">{name ? "Local profile" : "Add a name to personalise your profile"}</p>
        </div>
        {!editing ? (
          <button
            type="button"
            className="profile-edit"
            aria-label="Edit profile name"
            onClick={() => setEditing(true)}
          >
            <Pencil aria-hidden />
          </button>
        ) : null}
      </section>

      <div className="profile-stats">
        <Link href="/downloads" className="profile-stat">
          <span className="profile-stat-icon" aria-hidden><Download /></span>
          <span className="profile-stat-value">{ready ? downloadsCount : "—"}</span>
          <span className="profile-stat-label">Downloads</span>
        </Link>
        <div className="profile-stat">
          <span className="profile-stat-icon" aria-hidden><Heart /></span>
          <span className="profile-stat-value">{ready ? liked.length : "—"}</span>
          <span className="profile-stat-label">Liked titles</span>
        </div>
      </div>

      <section className="profile-section" aria-labelledby="profile-liked-title">
        <div className="profile-section-head">
          <h2 id="profile-liked-title">Liked titles</h2>
          <span>{ready ? liked.length : 0}</span>
        </div>
        {ready && liked.length ? (
          <ul className="library-list">
            {liked.map((entry) => {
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
                    <span className="library-row-meta">{entry.type === "movie" ? "Movie" : "Series"}</span>
                  </span>
                </Link>
                <button
                  type="button"
                  className="library-remove"
                  aria-label={`Remove ${entry.title} from liked titles`}
                  onClick={() => removeLike(entry)}
                >
                  <Heart aria-hidden className="is-filled" />
                </button>
              </li>
              );
            })}
          </ul>
        ) : (
          <p className="profile-empty">
            {ready ? "Tap Like on any title to save it here." : "Loading your liked titles…"}
          </p>
        )}
      </section>

      <section className="profile-section" aria-labelledby="profile-data-title">
        <div className="profile-section-head">
          <h2 id="profile-data-title">Local data</h2>
        </div>
        <button type="button" className="profile-danger" onClick={resetAll}>
          <Trash2 aria-hidden />
          Clear profile, downloads and likes
        </button>
      </section>
    </div>
  );
}
