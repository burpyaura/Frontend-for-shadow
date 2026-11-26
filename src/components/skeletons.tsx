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
