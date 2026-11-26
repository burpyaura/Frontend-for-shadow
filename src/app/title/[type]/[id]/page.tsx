import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, Star, Tv } from "lucide-react";
import {
  backdropUrl,
  cleanResults,
  getMediaDetails,
  posterUrl,
  profileUrl,
  type MediaDetails,
  type MediaType,
} from "@/lib/tmdb";
import { TrailerButton } from "@/components/trailer-dialog";
import { MediaRow } from "@/components/media-row";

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

function runtimeText(minutes?: number) {
  if (!minutes) return null;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours ? `${hours}h${mins ? ` ${mins}m` : ""}` : `${mins}m`;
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

  const title = details.title || details.name || "Untitled";
  const backdrop = backdropUrl(details.backdrop_path, "w780");
  const poster = posterUrl(details.poster_path, "w500");
  const year = (details.release_date || details.first_air_date || "").slice(0, 4);
  const date = details.release_date || details.first_air_date;
  const runtime = runtimeText(details.runtime);
  const cast = (details.credits?.cast ?? []).slice(0, 12);
  const similar = cleanResults(
    (details.recommendations?.results?.length
      ? details.recommendations.results
      : details.similar?.results) ?? [],
  ).slice(0, 14);

  return (
    <article className="page-pad pb-6">
      <div className="relative h-48 overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#08080A]">
        {backdrop ? (
          <Image
            src={backdrop}
            alt=""
            fill
            priority
            sizes="(max-width: 430px) 100vw, 430px"
            className="object-cover object-top"
          />
        ) : null}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(7,7,10,0.95) 0%, rgba(7,7,10,0.35) 55%, rgba(7,7,10,0.25) 100%)",
          }}
        />
        <span className="hero-badge">
          {type === "movie" ? "Featured Film" : "Featured Series"}
        </span>
      </div>

      <div className="relative -mt-12 flex gap-3 px-1">
        <div className="relative h-[132px] w-[92px] shrink-0 overflow-hidden rounded-xl border border-white/20 shadow-xl">
          {poster ? (
            <Image
              src={poster}
              alt={title}
              fill
              sizes="92px"
              className="object-cover"
            />
          ) : null}
        </div>

        <div className="min-w-0 flex-1 pt-14">
          <p className="page-eyebrow">{type === "movie" ? "Movie" : "Series"}</p>
          <h1 className="mt-1 text-xl font-black uppercase italic leading-tight tracking-tight text-white">
            {title}
          </h1>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12.5px] font-semibold text-zinc-300">
        {details.vote_average > 0 ? (
          <span className="flex items-center gap-1 font-bold text-[#FFC531]">
            <Star className="size-3.5 fill-current" aria-hidden />
            {details.vote_average.toFixed(1)}
            <span className="font-medium text-zinc-500">/10</span>
          </span>
        ) : null}
        {date ? (
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-zinc-500" aria-hidden />
            {new Date(date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
        ) : null}
        {runtime ? (
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5 text-zinc-500" aria-hidden />
            {runtime}
          </span>
        ) : null}
        {type === "tv" && details.number_of_seasons ? (
          <span className="flex items-center gap-1.5">
            <Tv className="size-3.5 text-zinc-500" aria-hidden />
            {details.number_of_seasons} season{details.number_of_seasons > 1 ? "s" : ""}
          </span>
        ) : null}
      </div>

      {details.tagline ? (
        <p className="mt-2 text-xs italic text-[#F0455A]">“{details.tagline}”</p>
      ) : null}

      {details.genres?.length ? (
        <div className="chip-row">
          {details.genres.map((genre) => (
            <Link
              key={genre.id}
              href={`/${type === "movie" ? "movies" : "tv"}?genre=${genre.id}`}
              className="chip"
            >
              {genre.name}
            </Link>
          ))}
        </div>
      ) : null}

      <div className="mt-4 flex items-center gap-2.5">
        <TrailerButton videos={details.videos} />
      </div>

      <p className="mt-5 text-[13px] leading-relaxed text-zinc-400">
        {details.overview || "No synopsis available yet."}
      </p>

      {cast.length ? (
        <section className="mt-8">
          <h2 className="section-title" style={{ fontSize: 17 }}>
            Top billed cast
          </h2>
          <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
            {cast.map((member) => (
              <div
                key={member.id}
                className="w-[92px] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#111116]"
              >
                <div className="relative aspect-[2/3] bg-[#18181F]">
                  {member.profile_path ? (
                    <Image
                      src={profileUrl(member.profile_path, "w300")!}
                      alt={member.name}
                      fill
                      sizes="92px"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="p-2">
                  <p className="truncate text-[11px] font-semibold text-white">{member.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-[10px] leading-tight text-zinc-500">
                    {member.character || "—"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {type === "tv" && details.seasons?.length ? (
        <section className="mt-8">
          <h2 className="section-title" style={{ fontSize: 17 }}>
            Seasons
          </h2>
          <div className="mt-3 flex flex-col gap-2.5">
            {details.seasons
              .filter((season) => season.season_number > 0 || details.seasons?.length === 1)
              .map((season) => (
                <div
                  key={season.id}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#111116] p-2.5"
                >
                  <div className="relative h-16 w-11 shrink-0 overflow-hidden rounded-md bg-[#18181F]">
                    {season.poster_path ? (
                      <Image
                        src={posterUrl(season.poster_path, "w300")!}
                        alt={season.name}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-white">{season.name}</p>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      {season.episode_count} episodes
                      {season.air_date ? ` · ${season.air_date.slice(0, 4)}` : ""}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </section>
      ) : null}

      {similar.length ? (
        <MediaRow title="More like this" items={similar} type={type} className="flush" />
      ) : null}
    </article>
  );
}
