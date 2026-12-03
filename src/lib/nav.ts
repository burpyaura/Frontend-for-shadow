export const NAV_ITEMS = [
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

export function isActivePath(
  pathname: string,
  href: string,
  currentParams: URLSearchParams,
) {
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
    return !["genre", "language", "category"].some((key) =>
      currentParams.has(key),
    );
  }
  return true;
}
