import { NextResponse } from "next/server";
import { cleanResults, searchMulti, type MediaType } from "@/lib/tmdb";

type SearchResult = { media_type?: string; id: number };

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  if (query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const data = await searchMulti(query);
    const results = cleanResults(data.results as SearchResult[])
      .slice(0, 8)
      .map((item) => ({
        ...item,
        media_type: (item.media_type ?? "movie") as MediaType,
      }));
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] }, { status: 502 });
  }
}
