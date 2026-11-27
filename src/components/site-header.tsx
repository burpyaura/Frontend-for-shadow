"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import type { MediaItem } from "@/lib/tmdb-shared";
import { cn } from "@/lib/utils";

interface SearchResult extends MediaItem {
  media_type: "movie" | "tv";
}

const NAV_ITEMS = [
  { key: "movies", label: "Movies", href: "/movies" },
  { key: "series", label: "Series", href: "/tv" },
  { key: "anime", label: "Anime", href: "/anime" },
  { key: "bollywood", label: "Bollywood Movies", href: "/movies?language=hi" },
  { key: "tollywood", label: "Tollywood Movies", href: "/movies?language=te" },
  { key: "hollywood", label: "Hollywood Movies", href: "/movies?language=en" },
  { key: "drama", label: "Drama", href: "/movies?genre=18" },
  { key: "cartoon", label: "Cartoon", href: "/movies?genre=16&category=cartoon" },
  { key: "animation", label: "Animation", href: "/movies?genre=16&category=animation" },
  { key: "education", label: "Education", href: "/movies?genre=99&category=education" },
] as const;

function isActivePath(pathname: string, href: string, currentParams: URLSearchParams) {
  const [hrefPath, hrefQuery] = href.split("?");
  const matchesPath =
    hrefPath === "/"
      ? pathname === "/"
      : pathname === hrefPath || pathname.startsWith(`${hrefPath}/`);
  if (!matchesPath) return false;

  if (hrefQuery) {
    return [...new URLSearchParams(hrefQuery)].every(
      ([key, value]) => currentParams.get(key) === value,
    );
  }

  if (hrefPath === "/movies") {
    return !["genre", "language", "category"].some((key) => currentParams.has(key));
  }
  return true;
}

function BrandMark() {
  return (
    <img
      src="/shadowplay-logo.svg"
      alt=""
      width={417}
      height={580}
      className="brand-logo"
      aria-hidden
    />
  );
}

export function SiteHeader() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const boxRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      setSearchError("");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setOpen(false);
    setResults([]);
    setSearchError("");
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        const data = (await res.json()) as { results?: SearchResult[]; error?: string };
        if (!res.ok) throw new Error(data.error || "Search is temporarily unavailable. Try again.");
        if (!cancelled) {
          setResults(data.results ?? []);
          setSearchError("");
          setOpen(true);
        }
      } catch (error) {
        if (!cancelled) {
          setResults([]);
          setSearchError(error instanceof Error ? error.message : "Search is temporarily unavailable. Try again.");
          setOpen(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  function submit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    setSearchOpen(false);
    if (trimmed) router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  function closeSearch() {
    setSearchOpen(false);
    setQuery("");
    setResults([]);
    setOpen(false);
  }

  return (
    <header className="header">
      <div className="header-top">
        <Link href="/" className="brand" aria-label="Shadow Play home">
          <BrandMark />
          <span className="brand-name">
            SHADOW <span className="brand-accent">PLAY</span>
          </span>
        </Link>

        <div className="header-actions">
          <ThemeToggle />
          <button
            type="button"
            className={cn("search-btn", searchOpen && "is-open")}
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))}
          >
            {searchOpen ? <X aria-hidden /> : <Search aria-hidden />}
          </button>
        </div>
      </div>

      {searchOpen ? (
        <form className="header-search" ref={boxRef} onSubmit={submit} role="search">
          <Search aria-hidden />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") closeSearch();
            }}
            placeholder="Search movies, series..."
            aria-label="Search movies and series"
            autoComplete="off"
          />
          {loading ? <Loader2 className="size-4 shrink-0 animate-spin" style={{ color: "var(--red-bright)" }} /> : null}
          <button type="submit" className="search-submit" aria-label="Submit search" disabled={!query.trim()}>
            <Search aria-hidden />
          </button>

          {open && query.trim().length >= 2 ? (
            <div className="search-pop">
              {searchError ? (
                <p className="search-pop-error" role="alert">{searchError}</p>
              ) : results.length ? (
                <>
                  <div className="search-pop-list">
                    {results.map((item) => (
                      <button
                        key={`${item.media_type}-${item.id}`}
                        type="button"
                        className="search-pop-item"
                        onClick={() => {
                          setOpen(false);
                          setSearchOpen(false);
                          router.push(`/title/${item.media_type}/${item.id}/trailer`);
                        }}
                      >
                        <span className="search-pop-thumb">
                          {item.poster_path ? (
                            <Image
                              src={`https://image.tmdb.org/t/p/w200${item.poster_path}`}
                              alt=""
                              fill
                              sizes="38px"
                              className="object-cover"
                            />
                          ) : null}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="search-pop-title">{item.title || item.name}</span>
                          <span className="search-pop-meta">
                            <span className="search-pop-type">
                              {item.media_type === "movie" ? "Movie" : "Series"}
                            </span>
                            <span>{(item.release_date || item.first_air_date || "").slice(0, 4) || "TBA"}</span>
                            {item.vote_average > 0 ? (
                              <span className="search-pop-rating">★ {item.vote_average.toFixed(1)}</span>
                            ) : null}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                  <Link
                    href={`/search?q=${encodeURIComponent(query.trim())}`}
                    className="search-pop-all"
                    onClick={() => {
                      setOpen(false);
                      setSearchOpen(false);
                    }}
                  >
                    <span>See all results for “{query.trim()}”</span>
                    <span aria-hidden>→</span>
                  </Link>
                </>
              ) : !loading ? (
                <p className="search-pop-empty">No matches for “{query.trim()}”.</p>
              ) : null}
            </div>
          ) : null}
        </form>
      ) : null}

      <nav className="main-nav" aria-label="Primary">
        {NAV_ITEMS.map(({ key, label, href }) => (
          <Link
            key={key}
            href={href}
            className={cn("nav-link", isActivePath(pathname, href, searchParams) && "is-active")}
            aria-current={isActivePath(pathname, href, searchParams) ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
