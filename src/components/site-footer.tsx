import Link from "next/link";
import { Clapperboard } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-white/5">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="brand-gradient flex size-8 items-center justify-center rounded-lg">
            <Clapperboard className="size-4 text-black" strokeWidth={2.5} />
          </span>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-white">
              Shadow<span className="brand-text">Play</span>
            </p>
            <p className="text-xs text-zinc-500">
              Trending movies, series &amp; anime — live from TMDB.
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-400">
          <Link href="/movies" className="transition hover:text-white">
            Movies
          </Link>
          <Link href="/tv" className="transition hover:text-white">
            Series
          </Link>
          <Link href="/anime" className="transition hover:text-white">
            Anime
          </Link>
          <Link href="/search" className="transition hover:text-white">
            Search
          </Link>
        </nav>

        <p className="text-xs text-zinc-600">
          Data &amp; images by{" "}
          <a
            href="https://www.themoviedb.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-400 underline underline-offset-2 transition hover:text-white"
          >
            The Movie Database
          </a>
          . This product uses the TMDB API but is not endorsed or certified by TMDB.
        </p>
      </div>
    </footer>
  );
}
