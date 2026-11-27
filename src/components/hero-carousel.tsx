"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Play, Star } from "lucide-react";
import type { MediaItem } from "@/lib/tmdb-shared";
import { displayTitle, itemType, releaseYear } from "@/lib/tmdb-shared";
import { cn } from "@/lib/utils";

const INTERVAL = 7000;

export function HeroCarousel({ items }: { items: MediaItem[] }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef<number | null>(null);

  const count = items.length;

  useEffect(() => {
    if (paused || count < 2) return;
    timer.current = window.setInterval(() => {
      setCurrent((i) => (i + 1) % count);
    }, INTERVAL);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [paused, count]);

  if (!count) return null;

  return (
    <section
      className="hero-carousel relative h-[78vh] min-h-[520px] w-full overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {items.map((item, index) => {
        const active = index === current;
        const backdrop = item.backdrop_path
          ? `https://image.tmdb.org/t/p/w1280${item.backdrop_path}`
          : item.poster_path
            ? `https://image.tmdb.org/t/p/w1280${item.poster_path}`
            : null;
        const mediaType = itemType(item);

        return (
          <div
            key={`${item.id}-${index}`}
            aria-hidden={!active}
            className={cn(
              "absolute inset-0 transition-opacity duration-1000",
              active ? "z-10 opacity-100" : "z-0 opacity-0",
            )}
          >
            {backdrop ? (
              <Image
                src={backdrop}
                alt={displayTitle(item)}
                fill
                priority={index === 0}
                sizes="100vw"
                className={cn(
                  "object-cover object-top transition-transform duration-[8000ms] ease-linear",
                  active ? "scale-105" : "scale-100",
                )}
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-zinc-800 to-black" />
            )}

            <div className="hero-image-scrim absolute inset-0 bg-gradient-to-r from-black/90 via-black/45 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#07070a] via-[#07070a]/70 to-transparent light-hero-scrim" />
          </div>
        );
      })}

      <div className="absolute inset-x-0 bottom-0 z-20 pb-14 pt-32 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div key={current} className="animate-fade-up max-w-2xl">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em]">
              <span className="brand-gradient rounded-full px-2.5 py-1 text-white">
                {itemType(items[current]) === "movie" ? "Movie" : "Series"}
              </span>
              <span className="hero-trending">#{current + 1} Trending today</span>
            </div>

            <h1 className="hero-copy text-shadow-hero mt-4 text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              {displayTitle(items[current])}
            </h1>

            <div className="hero-meta mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-300">
              <span>{releaseYear(items[current]) ?? "TBA"}</span>
              {items[current].vote_average > 0 ? (
                <span className="flex items-center gap-1 font-semibold text-amber-300">
                  <Star className="size-4 fill-amber-300" />
                  {items[current].vote_average.toFixed(1)}
                </span>
              ) : null}
              <span className="text-zinc-500">
                {items[current].vote_count.toLocaleString()} votes
              </span>
            </div>

            <p className="hero-meta mt-4 line-clamp-3 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              {items[current].overview || "No synopsis available yet."}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={`/title/${itemType(items[current])}/${items[current].id}/trailer`}
                className="brand-gradient flex h-11 items-center gap-2 rounded-full px-6 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition hover:brightness-110"
              >
                <Play className="size-4 fill-current" />
                Play trailer
              </Link>
              <Link
                href="/trending"
                className="hero-secondary flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white backdrop-blur transition hover:border-white/30 hover:bg-white/10"
              >
                Browse trending
              </Link>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-3">
            <div className="flex gap-2">
              {items.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setCurrent(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    index === current ? "w-8 bg-[#FF3768]" : "w-3 bg-white/25 hover:bg-white/50",
                  )}
                />
              ))}
            </div>
            <div className="ml-auto hidden gap-2 sm:flex">
              <button
                type="button"
                onClick={() => setCurrent((i) => (i - 1 + count) % count)}
                aria-label="Previous slide"
                className="hero-control flex size-10 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white backdrop-blur transition hover:border-amber-400/50 hover:bg-black/60"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => setCurrent((i) => (i + 1) % count)}
                aria-label="Next slide"
                className="hero-control flex size-10 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white backdrop-blur transition hover:border-amber-400/50 hover:bg-black/60"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
