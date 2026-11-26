"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MediaCard } from "@/components/media-card";
import type { MediaItem, MediaType } from "@/lib/tmdb-shared";
import { cn } from "@/lib/utils";

export function MediaRow({
  title,
  href,
  items,
  type,
  className,
}: {
  title: string;
  href?: string;
  items: MediaItem[];
  type?: MediaType;
  className?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);

  function scroll(direction: -1 | 1) {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" });
  }

  if (!items.length) return null;

  return (
    <section className={cn("group/row relative", className)}>
      <div className="mx-auto flex max-w-7xl items-baseline justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
          {title}
        </h2>
        {href ? (
          <Link
            href={href}
            className="shrink-0 text-xs font-medium uppercase tracking-widest text-zinc-400 transition hover:text-amber-300"
          >
            See all →
          </Link>
        ) : null}
      </div>

      <div className="relative mt-4">
        <div
          ref={scroller}
          className="no-scrollbar mx-auto flex max-w-7xl snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:gap-4 sm:px-6 lg:px-8"
        >
          {items.map((item, index) => (
            <MediaCard
              key={`${item.id}-${index}`}
              item={item}
              type={type}
              className="w-[42vw] shrink-0 snap-start sm:w-40 lg:w-[190px]"
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label="Scroll left"
          className="absolute left-0 top-0 bottom-6 z-10 hidden w-14 items-center justify-center bg-gradient-to-r from-[#07070a] via-[#07070a]/80 to-transparent text-white opacity-0 transition group-hover/row:opacity-100 focus-visible:opacity-100 lg:flex"
        >
          <span className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-black/70 backdrop-blur transition hover:scale-110 hover:border-amber-400/50">
            <ChevronLeft className="size-5" />
          </span>
        </button>
        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label="Scroll right"
          className="absolute right-0 top-0 bottom-6 z-10 hidden w-14 items-center justify-center bg-gradient-to-l from-[#07070a] via-[#07070a]/80 to-transparent text-white opacity-0 transition group-hover/row:opacity-100 focus-visible:opacity-100 lg:flex"
        >
          <span className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-black/70 backdrop-blur transition hover:scale-110 hover:border-amber-400/50">
            <ChevronRight className="size-5" />
          </span>
        </button>
      </div>
    </section>
  );
}
