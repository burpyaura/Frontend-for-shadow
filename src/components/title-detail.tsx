"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  BookmarkPlus,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Download,
  Film,
  Info,
  Languages,
  ListPlus,
  MessageCircle,
  Play,
  Share2,
  Star,
  Tv,
} from "lucide-react";
import { toast } from "sonner";
import type { MediaDetails, MediaItem, MediaType, TvEpisode } from "@/lib/tmdb-shared";
import { displayTitle, posterUrl } from "@/lib/tmdb-shared";

type CommentEntry = { id: string; text: string; rating: number; createdAt: string };

function languageName(code: string) {
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

function runtimeText(minutes?: number) {
  if (!minutes) return null;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours ? `${hours}h${remainder ? ` ${remainder}m` : ""}` : `${remainder}m`;
}

function storageKey(type: MediaType, id: number, kind: "list" | "watchlist") {
  return `shadowplay:${kind}:${type}:${id}`;
}

export function TitleDetail({
  details,
  type,
  recommendations,
  initialEpisodes = [],
  showTrailerPlayer = false,
  trailerKey = null,
}: {
  details: MediaDetails;
  type: MediaType;
  recommendations: MediaItem[];
  initialEpisodes?: TvEpisode[];
  showTrailerPlayer?: boolean;
  trailerKey?: string | null;
}) {
  const [activeSeason, setActiveSeason] = useState<number | null>(initialEpisodes[0]?.season_number ?? null);
  const [episodes, setEpisodes] = useState(initialEpisodes);
  const [activeEpisode, setActiveEpisode] = useState<TvEpisode | null>(null);
  const [seasonLoading, setSeasonLoading] = useState(false);
  const [episodeLoading, setEpisodeLoading] = useState(false);
  const [seasonError, setSeasonError] = useState("");
  const [episodeError, setEpisodeError] = useState("");
  const [tab, setTab] = useState<"for-you" | "comments">("for-you");
  const [language, setLanguage] = useState(details.original_language ?? "");
  const [playingKey, setPlayingKey] = useState(showTrailerPlayer ? trailerKey : null);
  const [saved, setSaved] = useState(false);
  const [watchlisted, setWatchlisted] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [comments, setComments] = useState<CommentEntry[]>([]);
  const [commentText, setCommentText] = useState("");
  const [commentRating, setCommentRating] = useState(0);

  const seasons = useMemo(
    () => (details.seasons ?? []).filter((season) => season.season_number > 0),
    [details.seasons],
  );
  const title = displayTitle(details);
  const date = details.release_date || details.first_air_date;
  const year = date?.slice(0, 4);
  const runtime = type === "movie" ? runtimeText(details.runtime) : null;
  const country = details.production_countries?.[0]?.name;
  const genre = details.genres?.[0]?.name;
  const image = activeEpisode?.still_path
    ? posterUrl(activeEpisode.still_path, "w1280")
    : posterUrl(details.backdrop_path ?? details.poster_path, "w1280");
  const commentKey = `shadowplay:comments:${type}:${details.id}`;
  const languageOptions = useMemo(() => {
    const languages = details.spoken_languages ?? [];
    if (languages.length) return languages.map((item) => ({ code: item.iso_639_1, label: item.english_name || item.name }));
    return details.original_language
      ? [{ code: details.original_language, label: languageName(details.original_language) }]
      : [];
  }, [details.original_language, details.spoken_languages]);

  useEffect(() => {
    try {
      setSaved(localStorage.getItem(storageKey(type, details.id, "list")) === "true");
      setWatchlisted(localStorage.getItem(storageKey(type, details.id, "watchlist")) === "true");
      setComments(JSON.parse(localStorage.getItem(commentKey) ?? "[]") as CommentEntry[]);
    } catch {
      setComments([]);
    }
  }, [commentKey, details.id, type]);

  async function changeSeason(value: number) {
    if (value === activeSeason) return;
    setSeasonLoading(true);
    setSeasonError("");
    setEpisodeError("");
    try {
      const response = await fetch(`/api/tv/${details.id}/season/${value}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load episodes. Try again.");
      setEpisodes((data.episodes ?? []) as TvEpisode[]);
      setActiveSeason(value);
      setActiveEpisode(null);
      setPlayingKey(showTrailerPlayer ? trailerKey : null);
    } catch (error) {
      setSeasonError(error instanceof Error ? error.message : "Could not load episodes. Try again.");
    } finally {
      setSeasonLoading(false);
    }
  }

  async function selectEpisode(episode: TvEpisode) {
    setEpisodeLoading(true);
    setEpisodeError("");
    setActiveEpisode(episode);
    setPlayingKey(showTrailerPlayer ? trailerKey : null);
    try {
      const response = await fetch(
        `/api/tv/${details.id}/season/${episode.season_number}/episode/${episode.episode_number}`,
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load this episode. Try again.");
      const selected = data as TvEpisode;
      setActiveEpisode(selected);
      setPlayingKey(showTrailerPlayer ? trailerKey : null);
    } catch (error) {
      setEpisodeError(error instanceof Error ? error.message : "Could not load this episode. Try again.");
    } finally {
      setEpisodeLoading(false);
    }
  }

  function toggleSaved(kind: "list" | "watchlist") {
    const next = kind === "list" ? !saved : !watchlisted;
    try {
      localStorage.setItem(storageKey(type, details.id, kind), String(next));
      if (kind === "list") setSaved(next);
      else setWatchlisted(next);
      toast.success(next ? "Saved on this device." : "Removed from your saved titles.");
    } catch {
      toast.error("Could not save this title. Check your browser storage settings.");
    }
  }

  async function shareTitle() {
    setShareLoading(true);
    try {
      const url = window.location.href;
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      toast.error("Could not share. Copy the page link from your browser.");
    } finally {
      setShareLoading(false);
    }
  }

  function addComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = commentText.trim();
    if (!text) return;
    const next = [{ id: crypto.randomUUID(), text, rating: commentRating, createdAt: new Date().toISOString() }, ...comments];
    try {
      localStorage.setItem(commentKey, JSON.stringify(next));
      setComments(next);
      setCommentText("");
      setCommentRating(0);
      toast.success("Comment saved on this device.");
    } catch {
      toast.error("Could not save your comment. Check your browser storage settings.");
    }
  }

  return (
    <article className="title-page">
      <section className="title-media" aria-label={`${title} media`}>
        {playingKey ? (
          <iframe
            key={playingKey}
            src={`https://www.youtube-nocookie.com/embed/${playingKey}?controls=1&rel=0&playsinline=1`}
            title={`${activeEpisode?.name ?? title} trailer`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : image ? (
          <Image src={image} alt={activeEpisode?.name ?? title} fill priority sizes="100vw" className="object-cover" />
        ) : (
          <div className="title-media-empty"><Clapperboard aria-hidden /><span>Artwork unavailable</span></div>
        )}
        {episodeLoading ? <div className="title-media-loading" role="status">Loading episode…</div> : null}
      </section>

      <div className="title-content">
        <header className="title-heading">
          <div className="title-heading-line">
            <h1>{title}</h1>
            <a className="title-info-link" href="#overview">Info <ChevronRight aria-hidden /></a>
          </div>
          {activeEpisode ? <p className="title-episode-label">S{String(activeEpisode.season_number).padStart(2, "0")} · E{String(activeEpisode.episode_number).padStart(2, "0")} {activeEpisode.name}</p> : null}
        </header>

        <div className="title-metadata" aria-label="Title information">
          <span><span className="metadata-icon">{type === "movie" ? <Film aria-hidden /> : <Tv aria-hidden />}</span>{type === "movie" ? "Movie" : "Series"}</span>
          {details.vote_average > 0 ? <span><Star className="metadata-star" aria-hidden />{details.vote_average.toFixed(1)}</span> : null}
          {year ? <span><CalendarDays aria-hidden />{year}</span> : null}
          {runtime ? <span>{runtime}</span> : null}
          {country ? <span>{country}</span> : null}
          {genre ? <span>{genre}</span> : null}
          {type === "tv" && details.number_of_seasons ? <span>{details.number_of_seasons} season{details.number_of_seasons === 1 ? "" : "s"}</span> : null}
        </div>

        {!showTrailerPlayer && trailerKey ? (
          <Link className="title-play-trailer" href={`/title/${type}/${details.id}/trailer`}>
            <Play aria-hidden /> Play Trailer
          </Link>
        ) : null}

        <div className="title-actions" aria-label="Title actions">
          <button type="button" className={saved ? "title-action is-selected" : "title-action"} onClick={() => toggleSaved("list")}>
            {saved ? <Check aria-hidden /> : <ListPlus aria-hidden />}<span>{saved ? "Added" : "Add to List"}</span>
          </button>
          <button type="button" className="title-action" onClick={shareTitle} disabled={shareLoading}>
            <Share2 aria-hidden /><span>{shareLoading ? "Sharing…" : "Share"}</span>
          </button>
          <button type="button" className="title-action" onClick={() => toast.info("A downloadable video source is not available for this title.")}>
            <Download aria-hidden /><span>Download</span>
          </button>
          <button type="button" className={watchlisted ? "title-action is-selected" : "title-action"} onClick={() => toggleSaved("watchlist")}>
            {watchlisted ? <Check aria-hidden /> : <BookmarkPlus aria-hidden />}<span>{watchlisted ? "In Watchlist" : "Watchlist"}</span>
          </button>
        </div>

        <section className="resources-section" aria-labelledby="resources-heading">
          <div className="section-heading-row">
            <h2 id="resources-heading">Resources</h2>
            <span className="resource-credit">Metadata by TMDB <Info aria-label="Language options reflect title metadata, not guaranteed playback tracks." /></span>
          </div>
          <div className="resource-selects">
            {languageOptions.length ? (
              <label className="resource-select-label"><span><Languages aria-hidden />Language</span>
                <span className="resource-select-wrap"><select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="Language">
                  {languageOptions.map((option) => <option key={option.code} value={option.code}>{option.label}</option>)}
                </select><ChevronDown aria-hidden /></span>
              </label>
            ) : null}
            {type === "tv" && seasons.length ? (
              <label className="resource-select-label"><span><Tv aria-hidden />Season</span>
                <span className="resource-select-wrap"><select value={activeSeason ?? seasons[0].season_number} onChange={(event) => void changeSeason(Number(event.target.value))} disabled={seasonLoading} aria-label="Season">
                  {seasons.map((season) => <option key={season.id} value={season.season_number}>{season.name || `Season ${season.season_number}`}</option>)}
                </select><ChevronDown aria-hidden /></span>
              </label>
            ) : null}
          </div>
          {seasonLoading ? <p className="title-inline-status" role="status">Loading episodes…</p> : null}
          {seasonError ? <p className="title-inline-error" role="alert">{seasonError}</p> : null}
        </section>

        {type === "tv" && activeSeason !== null && episodes.length ? (
          <section className="episode-section" aria-label="Episodes">
            <div className="episode-list" role="group" aria-label="Choose episode">
              <button type="button" className={!activeEpisode ? "episode-button is-active" : "episode-button"} onClick={() => { setActiveEpisode(null); setPlayingKey(showTrailerPlayer ? trailerKey : null); setEpisodeError(""); }} aria-pressed={!activeEpisode}>All</button>
              {episodes.map((episode) => (
                <button type="button" key={episode.id} className={activeEpisode?.id === episode.id ? "episode-button is-active" : "episode-button"} onClick={() => void selectEpisode(episode)} aria-pressed={activeEpisode?.id === episode.id}>
                  {String(episode.episode_number).padStart(2, "0")}
                </button>
              ))}
            </div>
            {episodeError ? <p className="title-inline-error" role="alert">{episodeError}</p> : null}
          </section>
        ) : null}

        <section className="title-tabs-section">
          <div className="title-tabs" role="tablist" aria-label="More about this title">
            <button type="button" role="tab" aria-selected={tab === "for-you"} className={tab === "for-you" ? "title-tab is-active" : "title-tab"} onClick={() => setTab("for-you")}>For You</button>
            <button type="button" role="tab" aria-selected={tab === "comments"} className={tab === "comments" ? "title-tab is-active" : "title-tab"} onClick={() => setTab("comments")}><MessageCircle aria-hidden />Comments</button>
          </div>

          {tab === "for-you" ? (
            <>
              {recommendations.length ? (
                <div className="recommendation-row" aria-label="Recommended titles">
                  {recommendations.map((item) => {
                    const itemTitle = displayTitle(item);
                    const poster = posterUrl(item.poster_path, "w500");
                    return (
                      <Link href={`/title/${type}/${item.id}`} className="recommendation-card" key={item.id}>
                        <div className="recommendation-poster">
                          {poster ? <Image src={poster} alt={itemTitle} fill sizes="112px" className="object-cover" /> : <span>{itemTitle}</span>}
                          {item.original_language ? <span className="recommendation-language">{item.original_language.toUpperCase()}</span> : null}
                        </div>
                        <span className="recommendation-title">{itemTitle}</span>
                      </Link>
                    );
                  })}
                </div>
              ) : <p className="title-empty-state">No recommendations are available yet.</p>}
            </>
          ) : (
            <div className="comments-panel">
              <form className="comment-form" onSubmit={addComment}>
                <label htmlFor="title-comment">Write a comment</label>
                <div className="comment-rating" role="group" aria-label="Your rating">
                  {[1, 2, 3, 4, 5].map((rating) => <button key={rating} type="button" aria-label={`${rating} star${rating === 1 ? "" : "s"}`} aria-pressed={commentRating === rating} onClick={() => setCommentRating(rating)}><Star className={commentRating >= rating ? "is-filled" : ""} aria-hidden /></button>)}
                </div>
                <div className="comment-compose"><textarea id="title-comment" value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="What did you think?" maxLength={500} /><button type="submit" disabled={!commentText.trim()}>Post</button></div>
                <p className="comment-local-note">Comments are stored on this device.</p>
              </form>
              {comments.length ? <div className="comment-list">{comments.map((comment) => <article className="comment-entry" key={comment.id}><div className="comment-entry-meta">{comment.rating ? <span><Star className="is-filled" aria-hidden />{comment.rating}/5</span> : null}<time dateTime={comment.createdAt}>{new Date(comment.createdAt).toLocaleDateString()}</time></div><p>{comment.text}</p></article>)}</div> : <p className="title-empty-state">No comments yet. Start the conversation.</p>}
            </div>
          )}
        </section>

        {details.overview ? <section className="title-overview" id="overview"><h2>About {title}</h2><p>{details.overview}</p></section> : null}
      </div>
    </article>
  );
}
