"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Search, Star } from "lucide-react";
import type { MediaItem } from "@/lib/tmdb-shared";

interface SearchResult extends MediaItem {
  media_type: "movie" | "tv";
}

function BrandLogo() {
  return (
    <svg viewBox="0 0 76 120" role="img" aria-label="Shadow Play logo">
      <defs>
        <linearGradient id="logoGrad" x1="16" y1="6" x2="60" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FF5A47" />
          <stop offset=".5" stopColor="#ED101F" />
          <stop offset="1" stopColor="#9E0011" />
        </linearGradient>
      </defs>
      <g transform="translate(16 0) skewX(-10)">
        <path fill="url(#logoGrad)" d="M8 0 H56 V20 H30 V50 H56 V120 H8 V100 H34 V70 H8 Z" />
        <path fill="rgba(255,255,255,.22)" d="M8 0 H56 V7 H8 Z" />
      </g>
    </svg>
  );
}

export function SiteHeader() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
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

  function submit() {
    const trimmed = query.trim();
    setOpen(false);
    if (trimmed) router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <header className="header">
      <Link href="/" className="brand" aria-label="Shadow Play home">
        <span className="brand-logo">
          <BrandLogo />
        </span>
        <span className="brand-divider" aria-hidden />
        <h1 className="brand-name">
          SHADOW <span className="brand-accent">PLAY</span>
        </h1>
      </Link>

      <div className="header-search" ref={boxRef}>
        <Search aria-hidden />
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => results.length && setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Enter") submit();
            if (event.key === "Escape") setOpen(false);
          }}
          placeholder="Search movies..."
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
                  onMouseDown={() => setOpen(false)}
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
    </header>
  );
}
