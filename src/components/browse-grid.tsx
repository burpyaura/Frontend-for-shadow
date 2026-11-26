import { MediaCard } from "@/components/media-card";
import type { MediaItem, MediaType } from "@/lib/tmdb-shared";
import { cleanResults } from "@/lib/tmdb-shared";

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
      <p className="no-results" style={{ marginTop: 20, textAlign: "left" }}>
        Nothing found here yet. Try another filter or check back later.
      </p>
    );
  }

  return (
    <div className="grid-posters">
      {results.map((item) => (
        <MediaCard key={`${type}-${item.id}`} item={item} type={type} sizes="(max-width: 430px) 46vw, 200px" />
      ))}
    </div>
  );
}
