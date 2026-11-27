import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  cleanResults,
  getMediaDetails,
  getTvSeason,
  type MediaDetails,
  type MediaType,
} from "@/lib/tmdb";
import { TitleDetail } from "@/components/title-detail";

interface PageProps {
  params: Promise<{ type: string; id: string }>;
}

function isMediaType(value: string): value is MediaType {
  return value === "movie" || value === "tv";
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { type, id } = await params;
  if (!isMediaType(type)) return { title: "Not found" };
  try {
    const details = await getMediaDetails(type, id);
    return {
      title: details.title || details.name || "Details",
      description: details.overview?.slice(0, 160),
    };
  } catch {
    return { title: "Details" };
  }
}

export default async function TitlePage({ params }: PageProps) {
  const { type, id } = await params;
  if (!isMediaType(type) || !/^\d+$/.test(id)) notFound();

  let details: MediaDetails;
  try {
    details = await getMediaDetails(type, id);
  } catch {
    notFound();
  }

  const similar = cleanResults(
    (details.recommendations?.results?.length
      ? details.recommendations.results
      : details.similar?.results) ?? [],
  ).slice(0, 14);
  const firstSeason = type === "tv"
    ? details.seasons?.find((season) => season.season_number > 0)
    : undefined;
  const trailerKey =
    details.videos?.results?.find((video) => video.site === "YouTube" && video.type === "Trailer" && video.official)?.key ??
    details.videos?.results?.find((video) => video.site === "YouTube" && (video.type === "Trailer" || video.type === "Teaser"))?.key ??
    null;
  const initialEpisodes = firstSeason
    ? await getTvSeason(id, firstSeason.season_number).then((season) => season.episodes ?? []).catch(() => [])
    : [];

  return (
    <TitleDetail
      details={details}
      type={type}
      recommendations={similar}
      initialEpisodes={initialEpisodes}
      trailerKey={trailerKey}
    />
  );
}
