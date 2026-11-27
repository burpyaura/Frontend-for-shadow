import { NextResponse } from "next/server";
import { cleanResults, searchMulti } from "@/lib/tmdb";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  if (query.length < 2) {
    return NextResponse.json({ results: [], error: "Enter at least 2 characters." }, { status: 400 });
  }

  try {
    const data = await searchMulti(query);
    const results = cleanResults(data.results)
      .filter((item) => item.media_type === "movie" || item.media_type === "tv")
      .slice(0, 8);
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json(
      { results: [], error: "Search is temporarily unavailable. Try again." },
      { status: 502 },
    );
  }
}
