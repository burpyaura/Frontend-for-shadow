"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import type { FormEvent } from "react";

export function HeaderSearch() {
  const router = useRouter();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const query = String(data.get("q") ?? "").trim();
    const params = new URLSearchParams({ category: "movie" });
    if (query) params.set("q", query);
    router.push(`/search?${params.toString()}`);
  }

  return (
    <form
      className="header-search-form"
      action="/search"
      method="get"
      role="search"
      onSubmit={onSubmit}
    >
      <input
        type="search"
        name="q"
        placeholder="Search titles"
        aria-label="Search movies and series"
      />
      <input type="hidden" name="category" value="movie" />
      <button type="submit" aria-label="Submit search">
        <Search aria-hidden />
      </button>
    </form>
  );
}
