"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, Star } from "lucide-react";
import type { MediaItem } from "@/lib/tmdb-shared";
import { displayTitle, itemType, releaseYear } from "@/lib/tmdb-shared";

const INTERVAL = 6000;

export function Hero({ items }: { items: MediaItem[] }) {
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

  const item = items[current];
  const backdrop = item.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${item.backdrop_path}`
    : item.poster_path
      ? `https://image.tmdb.org/t/p/w1280${item.poster_path}`
      : null;

  return (
    <section
      className="hero"
      aria-label="Featured movie"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className={`hero-art${paused ? "" : " swap"}`} key={`art-${current}`}>
        {backdrop ? (
          <Image
            src={backdrop}
            alt={displayTitle(item)}
            fill
            priority
            sizes="(max-width: 430px) 100vw, 430px"
            className="object-cover object-top"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-zinc-800 to-black" />
        )}
      </div>

      <span className="hero-badge">
        <Star className="badge-star fill-current" aria-hidden />
        #{current + 1} Spotlight
      </span>

      <div className="hero-info" key={`info-${current}`}>
        <h2 className="hero-title">{displayTitle(item)}</h2>
        <p className="hero-sub">
          {itemType(item) === "movie" ? "Featured Film" : "Featured Series"}
        </p>
        <p className="hero-meta">
          <span>{releaseYear(item) ?? "TBA"}</span>
          <span className="meta-sep" aria-hidden />
          {item.vote_average > 0 ? (
            <span className="hero-rating">
              <Star className="meta-star fill-current" aria-hidden />
              <b>{item.vote_average.toFixed(1)}</b>
              <span className="of">/10</span>
            </span>
          ) : null}
          <span className="meta-sep" aria-hidden />
          <span>{itemType(item) === "movie" ? "Movie" : "Series"}</span>
        </p>
        <p className="hero-desc">{item.overview || "No synopsis available yet."}</p>
        <Link href={`/title/${itemType(item)}/${item.id}`} className="hero-cta">
          <Play className="cta-play fill-current" aria-hidden />
          Watch Now
        </Link>
      </div>

      <div className="hero-dots" role="tablist" aria-label="Featured slides">
        {items.map((_, index) => (
          <button
            key={index}
            type="button"
            role="tab"
            aria-selected={index === current}
            aria-label={`Go to slide ${index + 1}`}
            className={`dot${index === current ? " is-active" : ""}`}
            onClick={() => setCurrent(index)}
          />
        ))}
      </div>
    </section>
  );
}
