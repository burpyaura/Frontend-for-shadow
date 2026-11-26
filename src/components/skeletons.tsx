import { Skeleton } from "@/components/ui/skeleton";

export function PosterGridSkeleton({ count = 18 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index}>
          <Skeleton className="aspect-[2/3] w-full rounded-xl bg-white/5" />
          <Skeleton className="mt-2 h-3.5 w-3/4 rounded bg-white/5" />
          <Skeleton className="mt-1.5 h-3 w-1/2 rounded bg-white/5" />
        </div>
      ))}
    </div>
  );
}

export function RowSkeleton() {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <Skeleton className="h-6 w-44 rounded bg-white/5" />
      <div className="mt-4 flex gap-3 overflow-hidden sm:gap-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="w-[42vw] shrink-0 sm:w-40 lg:w-[190px]">
            <Skeleton className="aspect-[2/3] w-full rounded-xl bg-white/5" />
          </div>
        ))}
      </div>
    </section>
  );
}
