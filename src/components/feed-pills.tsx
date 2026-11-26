import Link from "next/link";
import { CalendarDays, Eye, Flame, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

export const FEEDS = [
  { key: "trending", label: "Trending", icon: Flame },
  { key: "top", label: "Top Rated", icon: Trophy },
  { key: "recent", label: "Recently Added", icon: CalendarDays },
  { key: "watched", label: "Most Watched", icon: Eye },
] as const;

export type FeedKey = (typeof FEEDS)[number]["key"];

export function FeedPills({ active }: { active: FeedKey }) {
  return (
    <nav className="pill-nav" aria-label="Browse categories">
      {FEEDS.map(({ key, label, icon: Icon }) => (
        <Link
          key={key}
          href={key === "trending" ? "/" : `/?feed=${key}`}
          scroll={false}
          className={cn("pill", key === active && "is-active")}
        >
          <Icon className="pill-ic" aria-hidden />
          {label}
        </Link>
      ))}
    </nav>
  );
}
