import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { MediaItem, MediaType } from "@/lib/tmdb-shared";
import { displayTitle, itemType, posterUrl, releaseYear } from "@/lib/tmdb-shared";

const GENRE_NAMES: Record<number, string> = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
  10759: "Action",
  10765: "Sci-Fi",
  10768: "War",
};

function firstGenre(item: MediaItem) {
  const id = item.genre_ids?.[0];
  return id ? GENRE_NAMES[id] ?? null : null;
}

export function MediaCard({
  item,
  type,
  className,
  sizes = "(max-width: 430px) 45vw, 196px",
  prefetch = true,
}: {
  item: MediaItem;
  type?: MediaType;
  className?: string;
  sizes?: string;
  prefetch?: boolean;
}) {
  const mediaType = itemType(item, type);
  const poster = posterUrl(item.poster_path, "w342");
  const year = releaseYear(item);
  const rating = item.vote_average > 0 ? item.vote_average.toFixed(1) : null;
  const genre = firstGenre(item);

  return (
    <Link
      href={`/title/${mediaType}/${item.id}/trailer`}
      prefetch={prefetch}
      className={`movie-card${className ? ` ${className}` : ""}`}
    >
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
        <div className="poster-badges">
          <span className="card-badge">{genre ?? (mediaType === "movie" ? "Movie" : "Series")}</span>
          {rating ? (
            <span className="card-rating">
              <Star className="card-rating-star fill-current" aria-hidden />
              {rating}
            </span>
          ) : null}
        </div>
      </div>
      <div className="card-info">
        <p className="card-title">{displayTitle(item)}</p>
        <p className="card-meta">
          {year ? <span>{year}</span> : null}
          {year ? <span className="meta-sep" aria-hidden /> : null}
          <span>{mediaType === "movie" ? "Movie" : "Series"}</span>
        </p>
      </div>
    </Link>
  );
}
