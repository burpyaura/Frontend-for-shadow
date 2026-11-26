export default function HomeLoading() {
  return (
    <div>
      <div className="hero-block">
        <div className="h-[228px] animate-pulse rounded-[22px] border border-white/5 bg-white/[0.04]" />
        <div className="hero-actions">
          <div className="h-10 w-28 animate-pulse rounded-xl bg-white/5" />
        </div>
      </div>
      <section className="section">
        <div className="h-5 w-36 animate-pulse rounded bg-white/5" />
        <div className="poster-row mt-3">
          {Array.from({ length: 6 }).map((_, index) => (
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
    </div>
  );
}
