import Link from "next/link";
import { getGenres } from "@/lib/tmdb";
import { cn } from "@/lib/utils";

const FEATURED = ["Action", "Adventure", "Comedy", "Drama", "Horror", "Sci-Fi", "Thriller", "Romance", "Animation", "Documentary"];

export async function GenreCloud() {
  const { genres } = await getGenres("movie");
  const picks = FEATURED.map(
    (name) => genres.find((genre) => genre.name === name)?.id,
  ).filter((id): id is number => id !== undefined);

  if (!picks.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {picks.map((id, index) => (
          <Link
            key={id}
            href={`/movies?genre=${id}`}
            className={cn(
              "shrink-0 rounded-full border px-4 py-1.5 text-sm transition",
              index % 2 === 0
                ? "border-white/10 bg-white/5 text-zinc-300 hover:border-amber-400/40 hover:text-amber-300"
                : "border-white/10 bg-transparent text-zinc-400 hover:border-amber-400/40 hover:text-amber-300",
            )}
          >
            {genres.find((genre) => genre.id === id)?.name}
          </Link>
        ))}
      </div>
    </section>
  );
}
