"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clearListStates } from "@/lib/list-state";

const GENRES = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 35, name: "Comedy" },
  { id: 18, name: "Drama" },
  { id: 53, name: "Thriller" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Sci-Fi" },
  { id: 16, name: "Animation" },
  { id: 27, name: "Horror" },
] as const;

const HIDDEN_PATHS = ["/tv", "/anime", "/trending", "/profile", "/downloads"];

export function GenreChips() {
  const pathname = usePathname();
  if (
    HIDDEN_PATHS.some(
      (path) => pathname === path || pathname.startsWith(`${path}/`),
    )
  ) {
    return null;
  }

  return (
    <nav className="genre-chips" aria-label="Browse genres">
      <Link
        href="/movies"
        className="genre-chip"
        onClick={() => {
          clearListStates("/movies?");
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }}
      >
        All
      </Link>
      {GENRES.map((genre) => (
        <Link
          key={genre.id}
          href={`/movies?genre=${genre.id}`}
          className="genre-chip"
          onClick={() => {
            clearListStates("/movies?");
            window.scrollTo({ top: 0, left: 0, behavior: "instant" });
          }}
        >
          {genre.name}
        </Link>
      ))}
    </nav>
  );
}
