"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Search, TrendingUp, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { MediaItem } from "@/lib/tmdb-shared";
import { cn } from "@/lib/utils";

interface SearchResult extends MediaItem {
  media_type: "movie" | "tv";
}

export function SearchOverlay({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
      setActive(0);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [open]);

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
          setActive(0);
        }
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const goToResults = useCallback(
    (q: string) => {
      const trimmed = q.trim();
      if (!trimmed) return;
      onOpenChange(false);
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    },
    [onOpenChange, router],
  );

  const openResult = useCallback(
    (item: SearchResult) => {
      onOpenChange(false);
      router.push(`/title/${item.media_type}/${item.id}`);
    },
    [onOpenChange, router],
  );

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (results[active]) openResult(results[active]);
      else goToResults(query);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-[12%] max-h-[70vh] w-[calc(100%-2rem)] max-w-2xl translate-y-0 gap-0 overflow-hidden rounded-2xl border-white/10 bg-[#101014]/95 p-0 text-zinc-100 shadow-2xl backdrop-blur-2xl"
      >
        <DialogTitle className="sr-only">Search movies and series</DialogTitle>
        <DialogDescription className="sr-only">
          Search the live TMDB catalogue for movies, series and anime.
        </DialogDescription>

        <div className="flex items-center gap-3 border-b border-white/10 px-4">
          <Search className="size-5 shrink-0 text-zinc-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search movies, series, anime…"
            className="h-14 w-full bg-transparent text-base text-white placeholder:text-zinc-500 focus:outline-none"
            autoComplete="off"
            spellCheck={false}
          />
          {loading ? (
            <Loader2 className="size-5 shrink-0 animate-spin text-amber-400" />
          ) : query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="rounded-full p-1 text-zinc-500 transition hover:bg-white/10 hover:text-white"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          ) : null}
          <kbd className="hidden shrink-0 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 sm:block">
            ESC
          </kbd>
        </div>

        <div className="max-h-[calc(70vh-3.5rem)] overflow-y-auto overscroll-contain">
          {query.trim().length < 2 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-white/5">
                <TrendingUp className="size-6 text-amber-400" />
              </div>
              <p className="text-sm text-zinc-400">
                Type at least two characters to search the catalogue.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {["Dune", "Oppenheimer", "Jujutsu Kaisen", "Severance"].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300 transition hover:border-amber-400/40 hover:text-amber-300"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : !loading && results.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-zinc-400">
              No matches for “{query.trim()}”. Try a different title.
            </p>
          ) : (
            <ul className="p-2">
              {results.map((item, index) => (
                <li key={`${item.media_type}-${item.id}`}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(index)}
                    onClick={() => openResult(item)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl p-2 text-left transition",
                      index === active ? "bg-white/10" : "hover:bg-white/5",
                    )}
                  >
                    <span className="relative h-16 w-11 shrink-0 overflow-hidden rounded-md bg-white/5">
                      {item.poster_path ? (
                        <Image
                          src={`https://image.tmdb.org/t/p/w200${item.poster_path}`}
                          alt=""
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-white">
                        {item.title || item.name}
                      </span>
                      <span className="mt-0.5 flex items-center gap-2 text-xs text-zinc-500">
                        <span className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-zinc-400">
                          {item.media_type === "movie" ? "Movie" : "Series"}
                        </span>
                        <span>
                          {(item.release_date || item.first_air_date || "").slice(0, 4) ||
                            "—"}
                        </span>
                        {item.vote_average > 0 ? (
                          <span className="text-amber-400">
                            ★ {item.vote_average.toFixed(1)}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {query.trim().length >= 2 ? (
          <div className="border-t border-white/10 p-2">
            <Link
              href={`/search?q=${encodeURIComponent(query.trim())}`}
              onClick={() => onOpenChange(false)}
              className="flex items-center justify-between rounded-lg px-3 py-2 text-xs text-zinc-400 transition hover:bg-white/5 hover:text-white"
            >
              <span>See all results for “{query.trim()}”</span>
              <span aria-hidden>→</span>
            </Link>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
