"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import type { MediaItem } from "@/lib/tmdb-shared";
import { cn } from "@/lib/utils";

interface SearchResult extends MediaItem {
  media_type: "movie" | "tv";
}

const NAV_ITEMS = [
  { key: "home", label: "Home", href: "/" },
  { key: "movies", label: "Movies", href: "/movies" },
  { key: "series", label: "Series", href: "/tv" },
  { key: "anime", label: "Anime", href: "/anime" },
] as const;

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1-.3 2.1.3 2.4 1.4Z" />
        <path d="m6.2 5.3 3.1 3.9" />
        <path d="m12.4 3.4 3.1 4" />
        <path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
      </svg>
    </span>
  );
}

export function SiteHeader() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        const data = (await res.json()) as { results?: SearchResult[] };
        if (!cancelled) {
          setResults(data.results ?? []);
          setOpen(true);
        }
      } catch {
        if (!cancelled) setResults([]);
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

  function submit() {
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

      {searchOpen ? (
        <div className="header-search" ref={boxRef}>
          <Search aria-hidden />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") submit();
              if (event.key === "Escape") closeSearch();
            }}
            placeholder="Search movies, series..."
            aria-label="Search movies and categories"
            autoComplete="off"
          />
          {loading ? <Loader2 className="size-4 shrink-0 animate-spin" style={{ color: "var(--red-bright)" }} /> : null}

          {open && query.trim().length >= 2 ? (
            <div className="search-pop">
              {results.length ? (
                <>
                  <div className="search-pop-list">
                    {results.map((item) => (
                      <button
                        key={`${item.media_type}-${item.id}`}
                        type="button"
                        className="search-pop-item"
                        onMouseDown={() => {
                          setOpen(false);
                          setSearchOpen(false);
                          router.push(`/title/${item.media_type}/${item.id}`);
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
                    onMouseDown={() => {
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
        </div>
      ) : null}

      <nav className="main-nav" aria-label="Primary">
        {NAV_ITEMS.map(({ key, label, href }) => (
          <Link
            key={key}
            href={href}
            className={cn("nav-link", isActivePath(pathname, href) && "is-active")}
            aria-current={isActivePath(pathname, href) ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
