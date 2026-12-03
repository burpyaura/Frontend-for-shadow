import { NextResponse } from "next/server";
import {
  cleanResults,
  discover,
  getAnime,
  getAnimeMovies,
  getShortDramas,
  type MediaType,
} from "@/lib/tmdb";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const requestedPage = Number(params.get("page")) || 1;
  const page = Math.min(Math.max(Math.floor(requestedPage), 1), 500);
  const type: MediaType = params.get("type") === "tv" ? "tv" : "movie";
  const sort = params.get("sort") ?? "popularity.desc";
  const mode = params.get("mode");

  try {
    let data;
    if (mode === "anime") {
      data = type === "movie" ? await getAnimeMovies(page, sort) : await getAnime(page, sort);
    } else if (mode === "short-drama" && type === "tv") {
      data = await getShortDramas(page, sort);
    } else {
      const genre = params.get("genre") ?? undefined;
      const language = params.get("language") ?? undefined;
      data = await discover(type, { page, genre, sort, language });
    }

    return NextResponse.json(
      {
        ...data,
        results: cleanResults(data.results),
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600",
        },
      },
    );
  } catch {
    return NextResponse.json({ error: "Could not load more titles." }, { status: 502 });
  }
}
