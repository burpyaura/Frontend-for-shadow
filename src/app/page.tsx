import {
  cleanResults,
  getAnime,
  getAnimeMovies,
  getNowPlaying,
  getPopularMovies,
  getPopularTV,
  getTopRatedMovies,
  getTrending,
  getUpcoming,
  type MediaItem,
  type MediaType,
} from "@/lib/tmdb";
import { HeroCarousel } from "@/components/hero-carousel";
import { MediaRow } from "@/components/media-row";
import { GenreCloud } from "@/components/genre-cloud";

function top(items: MediaItem[], n = 14) {
  return cleanResults(items).slice(0, n);
}

function withType(items: MediaItem[], type: MediaType) {
  return items.map((item) => ({ ...item, media_type: type as MediaType }));
}

export default async function HomePage() {
  const [
    trendingWeek,
    trendingDay,
    popularMovies,
    nowPlaying,
    popularTV,
    animeSeries,
    animeFilms,
    topRated,
    upcoming,
  ] = await Promise.all([
    getTrending("week"),
    getTrending("day"),
    getPopularMovies(),
    getNowPlaying(),
    getPopularTV(),
    getAnime(),
    getAnimeMovies(),
    getTopRatedMovies(),
    getUpcoming(),
  ]);

  const heroItems = cleanResults(trendingWeek.results)
    .filter((item) => item.backdrop_path)
    .slice(0, 6);

  return (
    <div>
      <HeroCarousel items={heroItems} />

      <div className="relative z-10 -mt-6 flex flex-col gap-12 pb-16">
        <GenreCloud />

        <MediaRow
          title="Trending today"
          href="/trending"
          items={withType(top(trendingDay.results), "movie")}
        />
        <MediaRow
          title="Popular movies"
          href="/movies"
          type="movie"
          items={top(popularMovies.results)}
        />
        <MediaRow
          title="In cinemas now"
          href="/movies?sort=popularity.desc"
          type="movie"
          items={top(nowPlaying.results)}
        />
        <MediaRow
          title="Binge-worthy series"
          href="/tv"
          type="tv"
          items={top(popularTV.results)}
        />
        <MediaRow
          title="Anime spotlight"
          href="/anime"
          type="tv"
          items={top(animeSeries.results)}
        />
        <MediaRow
          title="Top rated of all time"
          href="/movies?sort=vote_average.desc"
          type="movie"
          items={top(topRated.results)}
        />
        <MediaRow
          title="Anime films"
          href="/anime"
          type="movie"
          items={top(animeFilms.results)}
        />
        <MediaRow
          title="Coming soon"
          type="movie"
          items={top(upcoming.results)}
        />
      </div>
    </div>
  );
}
