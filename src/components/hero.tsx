"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import type { MediaItem } from "@/lib/tmdb-shared";
import { displayTitle, itemType } from "@/lib/tmdb-shared";
import { useSettings } from "@/lib/library";

const INTERVAL = 5000;

export function Hero({ items }: { items: MediaItem[] }) {
  const [current, setCurrent] = useState(0);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const settings = useSettings();
  const heroRef = useRef<HTMLElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const clickResetTimer = useRef<number | null>(null);

  const count = items.length;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const onChange = () => setTabVisible(document.visibilityState !== "hidden");
    onChange();
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  useEffect(() => {
    const element = heroRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (count < 2 || reducedMotion || settings?.dataSaver || !visible || !tabVisible) return;
    const timer = window.setInterval(() => {
      setCurrent((index) => (index + 1) % count);
    }, INTERVAL);
    return () => window.clearInterval(timer);
  }, [count, reducedMotion, settings?.dataSaver, tabVisible, visible]);

  useEffect(
    () => () => {
      if (clickResetTimer.current !== null)
        window.clearTimeout(clickResetTimer.current);
    },
    [],
  );

  if (!count) return null;

  const item = items[current];

  return (
    <div className="hero-block">
      <section
        ref={heroRef}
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
          if (Math.abs(deltaX) < 45 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2)
            return;

          setCurrent(
            (index) => (index + (deltaX < 0 ? 1 : -1) + count) % count,
          );
          suppressClick.current = true;
          if (clickResetTimer.current !== null)
            window.clearTimeout(clickResetTimer.current);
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
          if (clickResetTimer.current !== null)
            window.clearTimeout(clickResetTimer.current);
          clickResetTimer.current = null;
        }}
      >
        {items.map((slide, index) => {
          const backdrop = slide.backdrop_path
            ? `https://image.tmdb.org/t/p/${settings?.dataSaver ? "w300" : "w780"}${slide.backdrop_path}`
            : slide.poster_path
              ? `https://image.tmdb.org/t/p/${settings?.dataSaver ? "w185" : "w780"}${slide.poster_path}`
              : null;
          const active = index === current;
          return (
            <Link
              key={slide.id}
              href={`/title/${itemType(slide)}/${slide.id}/trailer`}
              className={`hero-art${active ? " is-active" : ""}`}
              aria-label={`Play trailer for ${displayTitle(slide)}`}
              aria-hidden={!active}
              tabIndex={active ? 0 : -1}
            >
              {backdrop ? (
                <Image
                  src={backdrop}
                  alt={active ? displayTitle(slide) : ""}
                  fill
                  priority={index === 0}
                  loading={index === 1 ? "eager" : undefined}
                  sizes="(max-width: 430px) 100vw, 430px"
                  className="object-cover object-top"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-zinc-800 to-black" />
              )}
            </Link>
          );
        })}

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
        <h2 className="hero-featured-title">{displayTitle(item)}</h2>
        <Link
          href={`/title/${itemType(item)}/${item.id}/trailer`}
          className="hero-watch"
        >
          <Play className="hero-watch-icon fill-current" aria-hidden />
          Watch
        </Link>
      </div>
    </div>
  );
}
