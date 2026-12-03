import Link from "next/link";
import { notFound } from "next/navigation";
import {
  cleanResults,
  getMediaDetails,
  type MediaDetails,
  type MediaType,
} from "@/lib/tmdb";
import { TitleDetail } from "@/components/title-detail";
import { BackButton } from "@/components/back-button";

interface PageProps {
  params: Promise<{ type: string; id: string }>;
}

function isMediaType(value: string): value is MediaType {
  return value === "movie" || value === "tv";
}

export default async function TrailerPage({ params }: PageProps) {
  const { type, id } = await params;
  if (!isMediaType(type) || !/^\d+$/.test(id)) notFound();

  let details: MediaDetails;
  try {
    details = await getMediaDetails(type, id);
  } catch {
    notFound();
  }

  const trailerKey =
    details.videos?.results?.find((video) => video.site === "YouTube" && video.type === "Trailer" && video.official)?.key ??
    details.videos?.results?.find((video) => video.site === "YouTube" && (video.type === "Trailer" || video.type === "Teaser"))?.key ??
    null;
  if (!trailerKey) {
    return (
      <main className="dedicated-trailer-page">
        <section className="trailer-unavailable">
          <h1>{details.title || details.name || "Trailer unavailable"}</h1>
          <p>No playable trailer is currently available for this title.</p>
          <Link href="/">Back to browse</Link>
        </section>
      </main>
    );
  }

  const recommendations = cleanResults(
    (details.recommendations?.results?.length
      ? details.recommendations.results
      : details.similar?.results) ?? [],
  ).slice(0, 14);
  return (
    <main className="dedicated-trailer-page">
      <BackButton className="trailer-back" label="Back to browse" />
      <TitleDetail
        details={details}
        type={type}
        recommendations={recommendations}
        showTrailerPlayer
        trailerKey={trailerKey}
      />
    </main>
  );
}
