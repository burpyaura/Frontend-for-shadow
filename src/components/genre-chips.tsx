import Link from "next/link";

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

export function GenreChips() {
  return (
    <nav className="genre-chips" aria-label="Browse genres">
      <Link href="/movies" className="genre-chip">
        All
      </Link>
      {GENRES.map((genre) => (
        <Link
          key={genre.id}
          href={`/movies?genre=${genre.id}`}
          className="genre-chip"
        >
          {genre.name}
        </Link>
      ))}
    </nav>
  );
}
