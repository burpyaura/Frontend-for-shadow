import Link from "next/link";
import { Clapperboard } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-14 border-t border-white/5 px-1 pb-2 pt-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="brand-gradient flex size-6 items-center justify-center rounded-md">
            <Clapperboard className="size-3.5 text-white" strokeWidth={2.5} />
          </span>
          <p className="footer-brand text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-300">
            Shadow<span className="text-[#FF3768]">Play</span>
          </p>
        </div>
        <p className="footer-copy text-[10.5px] leading-relaxed text-zinc-600">
          Data &amp; images by{" "}
          <a
            href="https://www.themoviedb.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-500 underline underline-offset-2 transition hover:text-zinc-300"
          >
            The Movie Database
          </a>
          . This product uses the TMDB API but is not endorsed or certified by TMDB.
        </p>
      </div>
    </footer>
  );
}
