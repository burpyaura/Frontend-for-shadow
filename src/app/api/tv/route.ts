import { NextResponse } from "next/server";
import { discover, cleanResults, type MediaItem } from "@/lib/tmdb";

const SORT_OPTIONS = new Set([
  "popularity.desc",
  "vote_average.desc",
  "first_air_date.desc",
]);

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const requestedPage = Number(params.get("page")) || 1;
  const page = Math.min(Math.max(Math.floor(requestedPage), 1), 500);
  const requestedSort = params.get("sort") ?? "popularity.desc";
  const sort = SORT_OPTIONS.has(requestedSort) ? requestedSort : "popularity.desc";

  try {
    const data = await discover("tv", { page, sort });
    return NextResponse.json({
      ...data,
      results: cleanResults(data.results as MediaItem[]),
    });
  } catch {
    return NextResponse.json({ error: "Could not load more series." }, { status: 502 });
  }
}
