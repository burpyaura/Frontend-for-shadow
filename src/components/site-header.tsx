"use client";

import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { key: "movies", label: "Movies", href: "/movies" },
  { key: "series", label: "Series", href: "/tv" },
  { key: "anime", label: "Anime", href: "/anime" },
  { key: "bollywood", label: "Bollywood Movies", href: "/movies?language=hi" },
  { key: "tollywood", label: "Tollywood Movies", href: "/movies?language=te" },
  { key: "hollywood", label: "Hollywood Movies", href: "/movies?language=en" },
  { key: "drama", label: "Drama", href: "/movies?genre=18" },
  { key: "cartoon", label: "Cartoon", href: "/movies?genre=16&category=cartoon" },
  { key: "animation", label: "Animation", href: "/movies?genre=16&category=animation" },
  { key: "education", label: "Education", href: "/movies?genre=99&category=education" },
] as const;

function isActivePath(pathname: string, href: string, currentParams: URLSearchParams) {
  const [hrefPath, hrefQuery] = href.split("?");
  const matchesPath =
    hrefPath === "/"
      ? pathname === "/"
      : pathname === hrefPath || pathname.startsWith(`${hrefPath}/`);
  if (!matchesPath) return false;

  if (hrefQuery) {
    return [...new URLSearchParams(hrefQuery)].every(
      ([key, value]) => currentParams.get(key) === value,
    );
  }

  if (hrefPath === "/movies") {
    return !["genre", "language", "category"].some((key) => currentParams.has(key));
  }
  return true;
}

function BrandMark() {
  return (
    <img
      src="/shadowplay-logo.svg"
      alt=""
      width={417}
      height={580}
      className="brand-logo"
      aria-hidden
    />
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <header className="header">
      <div className="header-top">
        <Link href="/" className="brand" aria-label="Shadow Play home">
          <BrandMark />
          <span className="brand-name">
            SHADOW <span className="brand-accent">PLAY</span>
          </span>
        </Link>

        <form className="header-search-form" action="/search" method="get" role="search">
          <input
            type="search"
            name="q"
            minLength={2}
            required
            placeholder="Search titles"
            aria-label="Search movies and series"
          />
          <input type="hidden" name="category" value="movie" />
          <button type="submit" aria-label="Submit search">
            <Search aria-hidden />
          </button>
        </form>
      </div>

      <nav className="main-nav" aria-label="Primary">
        {NAV_ITEMS.map(({ key, label, href }) => (
          <Link
            key={key}
            href={href}
            className={cn("nav-link", isActivePath(pathname, href, searchParams) && "is-active")}
            aria-current={isActivePath(pathname, href, searchParams) ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
