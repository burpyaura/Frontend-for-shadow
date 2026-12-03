import { NextResponse } from "next/server";
import { getTvEpisode } from "@/lib/tmdb";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; season: string; episode: string }> },
) {
  const { id, season, episode } = await params;
  if (!/^\d+$/.test(id) || !/^\d+$/.test(season) || !/^\d+$/.test(episode)) {
    return NextResponse.json({ error: "Invalid episode." }, { status: 400 });
  }

  try {
    return NextResponse.json(
      await getTvEpisode(id, Number(season), Number(episode)),
      {
        headers: {
          "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600",
        },
      },
    );
  } catch {
    return NextResponse.json({ error: "Could not load this episode. Try again." }, { status: 502 });
  }
}
