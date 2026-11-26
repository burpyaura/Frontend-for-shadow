import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { MediaItem, MediaType } from "@/lib/tmdb-shared";
import { displayTitle, itemType, posterUrl, releaseYear } from "@/lib/tmdb-shared";
import { cn } from "@/lib/utils";

export function MediaCard({
  item,
  type,
  className,
  sizes = "(min-width: 1024px) 190px, (min-width: 640px) 150px, 40vw",
}: {
  item: MediaItem;
  type?: MediaType;
  className?: string;
  sizes?: string;
}) {
  const mediaType = itemType(item, type);
  const poster = posterUrl(item.poster_path, "w500");
  const year = releaseYear(item);
  const rating = item.vote_average > 0 ? item.vote_average.toFixed(1) : null;

  return (
    <Link
      href={`/title/${mediaType}/${item.id}`}
      className={cn("group block", className)}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-zinc-900 ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1 group-hover:ring-amber-400/50 group-hover:shadow-[0_18px_40px_-16px_rgba(251,146,60,0.35)]">
        {poster ? (
          <Image
            src={poster}
            alt={displayTitle(item)}
            fill
            sizes={sizes}
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-900 p-3 text-center text-xs text-zinc-500">
            {displayTitle(item)}
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 to-transparent" />

        {item.media_type ? (
          <span className="absolute left-2 top-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur">
            {mediaType === "movie" ? "Movie" : "Series"}
          </span>
        ) : null}

        {rating ? (
          <span className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-semibold text-amber-300 backdrop-blur">
            <Star className="size-3 fill-amber-300" />
            {rating}
          </span>
        ) : null}

        <div className="absolute inset-x-0 bottom-0 p-3 opacity-0 transition duration-300 group-hover:opacity-100">
          <p className="line-clamp-3 text-[11px] leading-relaxed text-zinc-200">
            {item.overview || "No synopsis available."}
          </p>
        </div>
      </div>

      <div className="mt-2 px-0.5">
        <p className="truncate text-sm font-medium text-zinc-100 transition group-hover:text-amber-300">
          {displayTitle(item)}
        </p>
        <p className="mt-0.5 text-xs text-zinc-500">
          {year ?? "TBA"} · {mediaType === "movie" ? "Movie" : "Series"}
        </p>
      </div>
    </Link>
  );
}
