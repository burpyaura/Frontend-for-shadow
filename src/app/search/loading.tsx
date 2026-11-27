import { PosterGridSkeleton } from "@/components/skeletons";

export default function SearchLoading() {
  return (
    <div className="page-pad pb-12">
      <div className="h-3 w-16 animate-pulse rounded bg-white/5" />
      <div className="page-title mt-2 h-7 w-56 animate-pulse rounded bg-white/5" />
      <div className="mt-5 h-12 w-full animate-pulse rounded-xl bg-white/5" />
      <div className="mt-6">
        <PosterGridSkeleton count={12} />
      </div>
    </div>
  );
}
