import { PosterGridSkeleton } from "@/components/skeletons";

export default function SearchLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <div className="h-6 w-20 rounded bg-white/5" />
      <div className="mt-3 h-9 w-72 rounded bg-white/5" />
      <div className="mt-10">
        <PosterGridSkeleton count={12} />
      </div>
    </div>
  );
}
