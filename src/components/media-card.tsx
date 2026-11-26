import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { MediaItem, MediaType } from "@/lib/tmdb-shared";
import { displayTitle, itemType, posterUrl, releaseYear } from "@/lib/tmdb-shared";

export function MediaCard({
  item,
  type,
  className,
  sizes = "(max-width: 430px) 33vw, 100px",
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
    <Link href={`/title/${mediaType}/${item.id}`} className={`movie-card${className ? ` ${className}` : ""}`}>
      <div className="poster">
        {poster ? (
          <Image
            src={poster}
            alt={displayTitle(item)}
            fill
            sizes={sizes}
            className="object-cover"
          />
        ) : (
          <span className="poster-fallback">{displayTitle(item)}</span>
        )}
      </div>
      <p className="movie-meta">
        <Star className="star fill-current" aria-hidden />
        <b>{rating ?? "—"}</b>
        {year ? (
          <>
            <span className="meta-sep" aria-hidden />
            <span className="year">{year}</span>
          </>
        ) : null}
      </p>
    </Link>
  );
}
