"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import type { MediaItem } from "@/lib/tmdb-shared";
import { displayTitle, itemType } from "@/lib/tmdb-shared";

const INTERVAL = 2000;

export function Hero({ items }: { items: MediaItem[] }) {
  const [current, setCurrent] = useState(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const clickResetTimer = useRef<number | null>(null);

  const count = items.length;

  useEffect(() => {
    if (count < 2) return;
    const timer = window.setInterval(() => {
      setCurrent((i) => (i + 1) % count);
    }, INTERVAL);
    return () => window.clearInterval(timer);
  }, [count]);

  useEffect(() => () => {
    if (clickResetTimer.current !== null) window.clearTimeout(clickResetTimer.current);
  }, []);

  if (!count) return null;

  const item = items[current];
  const backdrop = item.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${item.backdrop_path}`
    : item.poster_path
      ? `https://image.tmdb.org/t/p/w1280${item.poster_path}`
      : null;

  return (
    <div className="hero-block">
      <section
        className="hero"
        aria-label="Featured movie"
        onPointerDown={(event) => {
          if (event.pointerType === "touch" || event.pointerType === "pen") {
            swipeStart.current = { x: event.clientX, y: event.clientY };
          }
        }}
        onPointerUp={(event) => {
          const start = swipeStart.current;
          swipeStart.current = null;
          if (!start) return;

          const deltaX = event.clientX - start.x;
          const deltaY = event.clientY - start.y;
          if (Math.abs(deltaX) < 45 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;

          setCurrent((index) => (index + (deltaX < 0 ? 1 : -1) + count) % count);
          suppressClick.current = true;
          if (clickResetTimer.current !== null) window.clearTimeout(clickResetTimer.current);
          clickResetTimer.current = window.setTimeout(() => {
            suppressClick.current = false;
            clickResetTimer.current = null;
          }, 500);
        }}
        onPointerCancel={() => {
          swipeStart.current = null;
        }}
        onClickCapture={(event) => {
          if (!suppressClick.current) return;
          event.preventDefault();
          event.stopPropagation();
          suppressClick.current = false;
          if (clickResetTimer.current !== null) window.clearTimeout(clickResetTimer.current);
          clickResetTimer.current = null;
        }}
      >
        <Link
          href={`/title/${itemType(item)}/${item.id}/trailer`}
          className="hero-art swap"
          key={`art-${current}`}
          aria-label={`Play trailer for ${displayTitle(item)}`}
        >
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
        </Link>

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

      <div className="hero-actions">
        <h2 className="hero-featured-title" key={`title-${current}`}>
          {displayTitle(item)}
        </h2>
        <Link href={`/title/${itemType(item)}/${item.id}/trailer`} className="hero-watch">
          <Play className="hero-watch-icon fill-current" aria-hidden />
          Watch
        </Link>
      </div>
    </div>
  );
}
