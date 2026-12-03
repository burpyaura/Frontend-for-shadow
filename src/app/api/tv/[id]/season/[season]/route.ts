import { NextResponse } from "next/server";
import { getTvSeason } from "@/lib/tmdb";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; season: string }> },
) {
  const { id, season } = await params;
  if (!/^\d+$/.test(id) || !/^\d+$/.test(season)) {
    return NextResponse.json({ error: "Invalid season." }, { status: 400 });
  }

  try {
    return NextResponse.json(await getTvSeason(id, Number(season)), {
      headers: {
        "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not load episodes. Try again." }, { status: 502 });
  }
}
