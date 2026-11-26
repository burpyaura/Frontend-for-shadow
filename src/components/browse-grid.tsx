import { MediaCard } from "@/components/media-card";
import type { MediaItem, MediaType } from "@/lib/tmdb";
import { cleanResults } from "@/lib/tmdb";

export function BrowseGrid({
  items,
  type,
}: {
  items: MediaItem[];
  type: MediaType;
}) {
  const results = cleanResults(items);

  if (!results.length) {
    return (
      <p className="rounded-2xl border border-white/10 bg-white/5 px-6 py-16 text-center text-sm text-zinc-400">
        Nothing found here yet. Try another filter or check back later.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {results.map((item) => (
        <MediaCard key={`${type}-${item.id}`} item={item} type={type} sizes="(min-width: 1280px) 15vw, (min-width: 1024px) 18vw, (min-width: 640px) 30vw, 44vw" />
      ))}
    </div>
  );
}
