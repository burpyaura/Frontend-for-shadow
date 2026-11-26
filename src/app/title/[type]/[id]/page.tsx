import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarDays,
  Clock,
  Film,
  Star,
  Tv,
} from "lucide-react";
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
  return hours ? `${hours}h ${mins ? `${mins}m` : ""}` : `${mins}m`;
}

function Score({ value }: { value: number }) {
  if (value <= 0) return null;
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-sm font-bold text-amber-300">
      <Star className="size-4 fill-amber-300" />
      {value.toFixed(1)}
      <span className="text-xs font-medium text-amber-300/70">/ 10</span>
    </span>
  );
}

function Fact({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-sm text-zinc-300">
      {icon}
      {label}
    </span>
  );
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
  const backdrop = backdropUrl(details.backdrop_path, "w1280");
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
    <article>
      <section className="relative">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          {backdrop ? (
            <Image
              src={backdrop}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-top opacity-60"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-[#07070a] via-[#07070a]/70 to-black/40" />
        </div>

        <div className="mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8 lg:pt-20">
          <div className="flex flex-col gap-8 sm:flex-row">
            <div className="w-40 shrink-0 sm:w-52 lg:w-60">
              <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-zinc-900 shadow-2xl ring-1 ring-white/15">
                {poster ? (
                  <Image
                    src={poster}
                    alt={title}
                    fill
                    sizes="(min-width: 640px) 240px, 160px"
                    className="object-cover"
                  />
                ) : null}
              </div>
            </div>

            <div className="min-w-0 max-w-3xl">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">
                {type === "movie" ? <Film className="size-4" /> : <Tv className="size-4" />}
                {type === "movie" ? "Movie" : "Series"}
              </p>
              <h1 className="text-shadow-hero mt-3 text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl">
                {title}
              </h1>
              {details.tagline ? (
                <p className="mt-2 text-base italic text-amber-200/80">“{details.tagline}”</p>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Score value={details.vote_average} />
                {date ? (
                  <Fact
                    icon={<CalendarDays className="size-4 text-zinc-500" />}
                    label={new Date(date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  />
                ) : null}
                {runtime ? (
                  <Fact icon={<Clock className="size-4 text-zinc-500" />} label={runtime} />
                ) : null}
                {type === "tv" && details.number_of_seasons ? (
                  <Fact
                    icon={<Tv className="size-4 text-zinc-500" />}
                    label={`${details.number_of_seasons} season${details.number_of_seasons > 1 ? "s" : ""}`}
                  />
                ) : null}
                <span className="rounded border border-white/15 px-1.5 py-0.5 text-[11px] font-medium uppercase text-zinc-400">
                  {details.original_language}
                </span>
              </div>

              {details.genres?.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {details.genres.map((genre) => (
                    <Link
                      key={genre.id}
                      href={`/${type === "movie" ? "movies" : "tv"}?genre=${genre.id}`}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300 transition hover:border-amber-400/40 hover:text-amber-300"
                    >
                      {genre.name}
                    </Link>
                  ))}
                </div>
              ) : null}

              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                {details.overview || "No synopsis available yet."}
              </p>

              <div className="mt-6">
                <TrailerButton videos={details.videos} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {cast.length ? (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
            Top billed cast
          </h2>
          <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-2 sm:gap-4">
            {cast.map((member) => (
              <div
                key={member.id}
                className="w-32 shrink-0 overflow-hidden rounded-xl bg-zinc-900 ring-1 ring-white/10 sm:w-36"
              >
                <div className="relative aspect-[2/3] bg-zinc-800">
                  {member.profile_path ? (
                    <Image
                      src={profileUrl(member.profile_path, "w300")!}
                      alt={member.name}
                      fill
                      sizes="144px"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="p-2.5">
                  <p className="truncate text-xs font-semibold text-white">{member.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-tight text-zinc-500">
                    {member.character || "—"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {type === "tv" && details.seasons?.length ? (
        <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
            Seasons
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {details.seasons
              .filter((season) => season.season_number > 0 || details.seasons?.length === 1)
              .map((season) => (
                <div
                  key={season.id}
                  className="flex gap-3 rounded-2xl bg-zinc-900/60 p-3 ring-1 ring-white/10"
                >
                  <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-lg bg-zinc-800">
                    {season.poster_path ? (
                      <Image
                        src={posterUrl(season.poster_path, "w300")!}
                        alt={season.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 py-1">
                    <p className="truncate text-sm font-semibold text-white">{season.name}</p>
                    <p className="mt-1 text-xs text-zinc-500">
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
        <MediaRow title="More like this" items={similar} type={type} className="mt-14" />
      ) : null}
    </article>
  );
}
