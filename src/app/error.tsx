"use client";

import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { GenreChips } from "@/components/genre-chips";
import { BottomNav } from "@/components/bottom-nav";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <>
      <div className="app">
        <SiteHeader />
        <GenreChips />
        <main className="flex-1">
          <div className="flex flex-col items-center gap-3 px-6 py-24 text-center">
            <div className="brand-gradient flex size-12 items-center justify-center rounded-2xl text-xl font-black text-white shadow-[0_10px_26px_-8px_rgba(232,23,79,0.7)]">
              !
            </div>
            <h1 className="error-title text-lg font-bold text-white">Something went wrong</h1>
            <p className="error-copy max-w-xs text-[13px] leading-relaxed text-zinc-400">
              We couldn’t reach the movie database just now. Give it another shot in a
              moment.
            </p>
            <Button
              onClick={reset}
              className="brand-gradient mt-1 h-10 rounded-full border-0 px-6 text-[13px] font-bold text-white shadow-[0_8px_18px_-8px_rgba(201,20,67,0.75)] hover:brightness-110"
            >
              Try again
            </Button>
          </div>
        </main>
      </div>
      <BottomNav />
    </>
  );
}
