export function PosterGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid-posters">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index}>
          <div className="poster animate-pulse" />
          <div className="mx-auto mt-2 h-3 w-3/4 animate-pulse rounded bg-white/5" />
        </div>
      ))}
    </div>
  );
}

export function MediaRowSkeleton({ cards = 6 }: { cards?: number }) {
  return (
    <section className="section" aria-hidden>
      <div className="section-head">
        <div className="h-5 w-36 animate-pulse rounded bg-white/5" />
      </div>
      <div className="poster-row mt-3">
        {Array.from({ length: cards }).map((_, index) => (
          <div key={index} className="movie-card">
            <div className="poster animate-pulse" />
            <div className="card-info">
              <div className="h-3.5 w-4/5 animate-pulse rounded bg-white/5" />
              <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-white/5" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HeroSkeleton() {
  return (
    <div className="hero-block" aria-hidden>
      <div className="h-[228px] animate-pulse rounded-[22px] border border-white/5 bg-white/[0.04]" />
      <div className="hero-actions">
        <div className="h-5 w-40 animate-pulse rounded bg-white/5" />
        <div className="h-10 w-28 animate-pulse rounded-xl bg-white/5" />
      </div>
    </div>
  );
}

export function BrowseLoading({ showChips = true }: { showChips?: boolean }) {
  return (
    <div className="page-pad pb-4">
      <div className="h-7 w-40 animate-pulse rounded bg-white/5" />
      {showChips ? (
        <div className="mt-4 flex gap-2 overflow-hidden">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-8 w-20 shrink-0 animate-pulse rounded-full bg-white/5" />
          ))}
        </div>
      ) : null}
      <div className="mt-6">
        <PosterGridSkeleton />
      </div>
    </div>
  );
}
