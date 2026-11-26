export default function HomeLoading() {
  return (
    <div>
      <div
        className="mx-2 mt-3 h-[230px] animate-pulse rounded-[20px] border border-white/5 bg-white/[0.04]"
      />
      <section className="section categories-section">
        <div className="h-5 w-28 animate-pulse rounded bg-white/5" />
        <div className="cat-grid mt-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-[86px] animate-pulse rounded-[18px] bg-white/[0.04]" />
          ))}
        </div>
      </section>
      <section className="section">
        <div className="h-5 w-32 animate-pulse rounded bg-white/5" />
        <div className="poster-row mt-3">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="movie-card">
              <div className="poster animate-pulse" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
