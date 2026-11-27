import { notFound, redirect } from "next/navigation";
import type { MediaType } from "@/lib/tmdb-shared";

interface PageProps {
  params: Promise<{ type: string; id: string }>;
}

function isMediaType(value: string): value is MediaType {
  return value === "movie" || value === "tv";
}

export default async function TitlePage({ params }: PageProps) {
  const { type, id } = await params;
  if (!isMediaType(type) || !/^\d+$/.test(id)) notFound();
  redirect(`/title/${type}/${id}/trailer`);
}
