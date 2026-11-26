import { Skeleton } from "@/components/ui/skeleton";

export default function TitleLoading() {
  return (
    <div>
      <div className="relative">
        <div className="absolute inset-0 -z-10 bg-zinc-900/40" />
        <div className="mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8 lg:pt-20">
          <div className="flex flex-col gap-8 sm:flex-row">
            <Skeleton className="aspect-[2/3] w-40 rounded-2xl bg-white/5 sm:w-52 lg:w-60" />
            <div className="flex-1 pt-2">
              <Skeleton className="h-4 w-24 rounded bg-white/5" />
              <Skeleton className="mt-4 h-10 w-2/3 rounded bg-white/5" />
              <Skeleton className="mt-3 h-4 w-40 rounded bg-white/5" />
              <Skeleton className="mt-6 h-16 w-full max-w-xl rounded bg-white/5" />
              <Skeleton className="mt-6 h-11 w-40 rounded-full bg-white/5" />
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <Skeleton className="h-6 w-40 rounded bg-white/5" />
        <div className="mt-4 flex gap-3 overflow-hidden">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-56 w-32 shrink-0 rounded-xl bg-white/5 sm:w-36" />
          ))}
        </div>
      </div>
    </div>
  );
}
