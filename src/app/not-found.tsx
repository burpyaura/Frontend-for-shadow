import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { GenreChips } from "@/components/genre-chips";
import { BottomNav } from "@/components/bottom-nav";

export default function NotFound() {
  return (
    <>
      <div className="app">
        <SiteHeader />
        <GenreChips />
        <main className="flex-1">
          <div className="flex flex-col items-center gap-3 px-6 py-24 text-center">
            <p className="brand-text text-6xl font-black italic">404</p>
            <h1 className="error-title text-lg font-bold text-white">Lost in the dark</h1>
            <p className="error-copy max-w-xs text-[13px] leading-relaxed text-zinc-400">
              This title doesn’t exist — or it never did. Head back and pick something
              from the trending shelf.
            </p>
            <Link
              href="/"
              className="brand-gradient mt-1 flex h-10 items-center rounded-full px-6 text-[13px] font-bold text-white shadow-[0_8px_18px_-8px_rgba(201,20,67,0.75)] transition hover:brightness-110"
            >
              Back to home
            </Link>
          </div>
        </main>
      </div>
      <BottomNav />
    </>
  );
}
