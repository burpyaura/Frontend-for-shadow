import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { MediaCard } from "@/components/media-card";
import type { MediaItem, MediaType } from "@/lib/tmdb-shared";
import { cleanResults } from "@/lib/tmdb-shared";
import { cn } from "@/lib/utils";

export function MediaRow({
  title,
  href,
  items,
  type,
  className,
}: {
  title: string;
  href?: string;
  items: MediaItem[];
  type?: MediaType;
  className?: string;
}) {
  const results = cleanResults(items);
  if (!results.length) return null;

  return (
    <section className={cn("section", className)}>
      <div className="section-head">
        <h2 className="section-title">{title}</h2>
        {href ? (
          <Link href={href} className="see-all">
            See All
            <ChevronRight className="chevron" aria-hidden />
          </Link>
        ) : null}
      </div>

      <div className="poster-row">
        {results.map((item, index) => (
          <MediaCard key={`${item.id}-${index}`} item={item} type={type} />
        ))}
      </div>
    </section>
  );
}
