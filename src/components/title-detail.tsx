"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Clock3,
  Download,
  Film,
  Languages,
  Heart,
  MapPin,
  Star,
  Tags,
  Tv,
} from "lucide-react";
import { toast } from "sonner";
import type { MediaDetails, MediaItem, MediaType, TvEpisode } from "@/lib/tmdb-shared";
import { displayTitle, posterUrl } from "@/lib/tmdb-shared";
import {
  addRecentlyViewed,
  isDownloaded,
  isLiked,
  setLiked as persistLiked,
  toggleDownload,
  useSettings,
} from "@/lib/library";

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
  const firstSeasonNumber =
    details.seasons?.find((season) => season.season_number > 0)?.season_number ?? null;
  const [activeSeason, setActiveSeason] = useState<number | null>(
    initialEpisodes[0]?.season_number ?? firstSeasonNumber,
  );
  const [episodes, setEpisodes] = useState(initialEpisodes);
  const [activeEpisode, setActiveEpisode] = useState<TvEpisode | null>(null);
  const [seasonLoading, setSeasonLoading] = useState(
    type === "tv" && initialEpisodes.length === 0 && firstSeasonNumber !== null,
  );
  const loadedSeasons = useRef<Set<number>>(
    new Set(initialEpisodes[0] ? [initialEpisodes[0].season_number] : []),
  );
  const seasonRequestRef = useRef<AbortController | null>(null);
  const episodeRequestRef = useRef(0);
  const [episodeLoading, setEpisodeLoading] = useState(false);
  const [seasonError, setSeasonError] = useState("");
  const [episodeError, setEpisodeError] = useState("");
  const [language, setLanguage] = useState(details.original_language ?? "");
  const [playingKey, setPlayingKey] = useState(showTrailerPlayer ? trailerKey : null);
  const [liked, setLiked] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const settings = useSettings();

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
  const imageSize = settings?.dataSaver ? "w300" : "w780";
  const image = activeEpisode?.still_path
    ? posterUrl(activeEpisode.still_path, imageSize)
    : posterUrl(details.backdrop_path ?? details.poster_path, imageSize);
  const autoplay = settings?.autoplayTrailers ?? true;
  const languageOptions = useMemo(() => {
    const languages = details.spoken_languages ?? [];
    if (languages.length) return languages.map((item) => ({ code: item.iso_639_1, label: item.english_name || item.name }));
    return details.original_language
      ? [{ code: details.original_language, label: languageName(details.original_language) }]
      : [];
  }, [details.original_language, details.spoken_languages]);

  useEffect(() => {
    setLiked(isLiked(type, details.id));
    setDownloaded(isDownloaded(type, details.id));
  }, [details.id, type]);

  useEffect(() => {
    addRecentlyViewed({
      id: details.id,
      type,
      title,
      posterPath: details.poster_path ?? null,
      year: (details.release_date || details.first_air_date || "").slice(0, 4),
    });
  }, [
    details.first_air_date,
    details.id,
    details.poster_path,
    details.release_date,
    title,
    type,
  ]);

  useEffect(() => {
    if (type !== "tv" || activeSeason === null) return;
    if (episodes.length || loadedSeasons.current.has(activeSeason)) return;
    if (seasonRequestRef.current) return;

    const controller = new AbortController();
    seasonRequestRef.current = controller;
    let cancelled = false;
    setSeasonLoading(true);
    setSeasonError("");

    (async () => {
      try {
        const response = await fetch(
          `/api/tv/${details.id}/season/${activeSeason}`,
          { signal: controller.signal },
        );
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error || "Could not load episodes. Try again.");
        if (!cancelled) {
          setEpisodes((data.episodes ?? []) as TvEpisode[]);
          loadedSeasons.current.add(activeSeason);
        }
      } catch (error) {
        if (!cancelled && (error as Error).name !== "AbortError") {
          setSeasonError(
            error instanceof Error
              ? error.message
              : "Could not load episodes. Try again.",
          );
        }
      } finally {
        const isCurrent = seasonRequestRef.current === controller;
        if (isCurrent) {
          seasonRequestRef.current = null;
        }
        if (!cancelled && isCurrent) setSeasonLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
      if (seasonRequestRef.current === controller) {
        seasonRequestRef.current = null;
      }
    };
  }, [activeSeason, details.id, episodes.length, type]);

  async function changeSeason(value: number) {
    if (value === activeSeason) return;
    seasonRequestRef.current?.abort();
    const controller = new AbortController();
    seasonRequestRef.current = controller;
    setSeasonLoading(true);
    setSeasonError("");
    setEpisodeError("");
    try {
      const response = await fetch(`/api/tv/${details.id}/season/${value}`, {
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load episodes. Try again.");
      setEpisodes((data.episodes ?? []) as TvEpisode[]);
      loadedSeasons.current.add(value);
      setActiveSeason(value);
      setActiveEpisode(null);
      setPlayingKey(showTrailerPlayer ? trailerKey : null);
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        setSeasonError(error instanceof Error ? error.message : "Could not load episodes. Try again.");
      }
    } finally {
      if (seasonRequestRef.current === controller) {
        seasonRequestRef.current = null;
        setSeasonLoading(false);
      }
    }
  }

  async function selectEpisode(episode: TvEpisode) {
    const requestId = episodeRequestRef.current + 1;
    episodeRequestRef.current = requestId;
    setEpisodeLoading(true);
    setEpisodeError("");
    setActiveEpisode(episode);
    setPlayingKey(showTrailerPlayer ? trailerKey : null);
    try {
      const response = await fetch(
        `/api/tv/${details.id}/season/${episode.season_number}/episode/${episode.episode_number}`,
      );
      const data = await response.json();
      if (requestId !== episodeRequestRef.current) return;
      if (!response.ok) throw new Error(data.error || "Could not load this episode. Try again.");
      const selected = data as TvEpisode;
      setActiveEpisode(selected);
      setPlayingKey(showTrailerPlayer ? trailerKey : null);
    } catch (error) {
      if (requestId !== episodeRequestRef.current) return;
      setEpisodeError(error instanceof Error ? error.message : "Could not load this episode. Try again.");
    } finally {
      if (requestId === episodeRequestRef.current) setEpisodeLoading(false);
    }
  }

  function toggleLike() {
    const next = !liked;
    try {
      persistLiked(
        {
          type,
          id: details.id,
          title,
          posterPath: details.poster_path ?? null,
        },
        next,
      );
      setLiked(next);
      toast.success(next ? "Added to liked titles." : "Removed from liked titles.");
    } catch {
      toast.error("Could not like this title. Check your browser storage settings.");
    }
  }

  function toggleSavedDownload() {
    const nowSaved = toggleDownload({
      id: details.id,
      type,
      title,
      posterPath: details.poster_path ?? null,
      year: (details.release_date || details.first_air_date || "").slice(0, 4),
      rating: details.vote_average ?? 0,
      savedAt: Date.now(),
    });
    setDownloaded(nowSaved);
    toast.success(nowSaved ? "Saved to Downloads." : "Removed from Downloads.");
  }

  return (
    <article className="title-page">
      <section className="title-media" aria-label={`${title} media`}>
        {playingKey ? (
          <iframe
            key={playingKey}
            src={`https://www.youtube-nocookie.com/embed/${playingKey}?controls=1&rel=0&playsinline=1${autoplay ? "&autoplay=1" : ""}`}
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
            <button
              type="button"
              className="title-info-link"
              onClick={() =>
                document
                  .getElementById("overview")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
            >
              Info <ChevronRight aria-hidden />
            </button>
          </div>
          {activeEpisode ? <p className="title-episode-label">S{String(activeEpisode.season_number).padStart(2, "0")} · E{String(activeEpisode.episode_number).padStart(2, "0")} {activeEpisode.name}</p> : null}
        </header>

        <div className="title-metadata" aria-label="Title information">
          <span><span className="metadata-icon">{type === "movie" ? <Film aria-hidden /> : <Tv aria-hidden />}</span>{type === "movie" ? "Movie" : "Series"}</span>
          {details.vote_average > 0 ? <span><Star className="metadata-star" aria-hidden />{details.vote_average.toFixed(1)}</span> : null}
          {year ? <span><CalendarDays aria-hidden />{year}</span> : null}
          {runtime ? <span><Clock3 aria-hidden />{runtime}</span> : null}
          {country ? <span><MapPin aria-hidden />{country}</span> : null}
          {genre ? <span><Tags aria-hidden />{genre}</span> : null}
          {type === "tv" && details.number_of_seasons ? <span><Tv aria-hidden />{details.number_of_seasons} season{details.number_of_seasons === 1 ? "" : "s"}</span> : null}
        </div>

        <div className="title-actions" aria-label="Title actions">
          <button type="button" className={liked ? "title-action is-selected" : "title-action"} onClick={toggleLike} aria-pressed={liked}>
            <Heart aria-hidden className={liked ? "title-heart is-liked" : "title-heart"} /><span>{liked ? "Liked" : "Like"}</span>
          </button>
          <button
            type="button"
            className={downloaded ? "title-action is-selected" : "title-action"}
            onClick={toggleSavedDownload}
            aria-pressed={downloaded}
          >
            <Download aria-hidden /><span>{downloaded ? "Saved" : "Download"}</span>
          </button>
        </div>

        <section className="resources-section" aria-label="Language and season options">
          <div className={`resource-selects${type === "movie" ? " is-movie" : ""}`}>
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
              <button type="button" className={!activeEpisode ? "episode-button is-active" : "episode-button"} onClick={() => { episodeRequestRef.current += 1; setEpisodeLoading(false); setActiveEpisode(null); setPlayingKey(showTrailerPlayer ? trailerKey : null); setEpisodeError(""); }} aria-pressed={!activeEpisode}>All</button>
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
          <h2 className="title-probably-heading">Probably</h2>
          {recommendations.length ? (
            <div className="recommendation-row" aria-label="Recommended titles">
              {recommendations.map((item) => {
                const itemTitle = displayTitle(item);
                const poster = posterUrl(item.poster_path, settings?.dataSaver ? "w185" : "w342");
                return (
                  <Link href={`/title/${type}/${item.id}/trailer`} className="recommendation-card" key={item.id}>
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
        </section>

        {details.overview ? <section className="title-overview" id="overview"><h2>About {title}</h2><p>{details.overview}</p></section> : null}
      </div>
    </article>
  );
}
