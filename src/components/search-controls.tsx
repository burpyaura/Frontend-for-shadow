"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mic, Search } from "lucide-react";

export type SearchCategory = "movie" | "series" | "anime" | "short-tv";

export type TrendingSearch = {
  id: number;
  type: "movie" | "tv";
  title: string;
  rank: number;
};

const CATEGORIES: { id: SearchCategory; label: string }[] = [
  { id: "movie", label: "Movie" },
  { id: "series", label: "Series" },
  { id: "anime", label: "Anime" },
  { id: "short-tv", label: "Short TV" },
];

type SpeechResult = { transcript: string };
type SpeechRecognitionEventLike = { results: ArrayLike<ArrayLike<SpeechResult>> };
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

export function SearchControls({
  query,
  category,
  trending,
}: {
  query: string;
  category: SearchCategory;
  trending: TrendingSearch[];
}) {
  const [draft, setDraft] = useState(query);
  const [listening, setListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");
  const speechRef = useRef<SpeechRecognitionLike | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => setDraft(query), [query]);

  function navigate(value: string, selectedCategory = category) {
    const clean = value.trim();
    if (clean.length < 2) {
      setVoiceMessage("Enter at least 2 characters to search.");
      inputRef.current?.focus();
      return;
    }
    const params = new URLSearchParams({ q: clean, category: selectedCategory });
    router.push(`/search?${params.toString()}`);
  }

  function toggleVoiceSearch() {
    if (listening) {
      speechRef.current?.stop();
      return;
    }

    const speechWindow = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setVoiceMessage("Voice search is not supported by this browser.");
      return;
    }

    setVoiceMessage("");
    const recognition = new Recognition();
    speechRef.current = recognition;
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const spokenQuery = event.results[0]?.[0]?.transcript?.trim();
      if (spokenQuery) {
        setDraft(spokenQuery);
        navigate(spokenQuery);
      } else {
        setVoiceMessage("No speech was detected. Try again.");
      }
    };
    recognition.onerror = (event) => {
      setVoiceMessage(event.error === "not-allowed"
        ? "Allow microphone access in your browser to use voice search."
        : "Voice search could not start. Try again.");
      setListening(false);
    };
    recognition.onend = () => setListening(false);

    try {
      recognition.start();
      setListening(true);
    } catch {
      setVoiceMessage("Voice search could not start. Try again.");
      setListening(false);
    }
  }

  function categoryHref(next: SearchCategory) {
    const params = new URLSearchParams({ category: next });
    if (query) params.set("q", query);
    return `/search?${params.toString()}`;
  }

  return (
    <div className="search-controls">
      <div className="search-topbar">
        <button
          type="button"
          className="search-back"
          aria-label="Go back"
          onClick={() => {
            if (window.history.length > 1) router.back();
            else router.push("/");
          }}
        >
          <ArrowLeft aria-hidden />
        </button>

        <form className="search-main-form" action="/search" method="get" role="search">
          <Search className="search-main-icon" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            name="q"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setVoiceMessage("");
            }}
            placeholder="Search movies..."
            aria-label="Search movies, series and anime"
            minLength={2}
            required
          />
          <input type="hidden" name="category" value={category} />
          <button type="submit" className="search-main-submit">Search</button>
        </form>

        <button
          type="button"
          className={`search-voice${listening ? " is-listening" : ""}`}
          aria-label={listening ? "Stop voice search" : "Start voice search"}
          aria-pressed={listening}
          onClick={toggleVoiceSearch}
        >
          <Mic aria-hidden />
        </button>
      </div>
      {listening ? <p className="search-voice-status" role="status">Listening… Speak your title.</p> : null}
      {voiceMessage ? <p className="search-voice-message" role="status">{voiceMessage}</p> : null}

      <section className="trending-searches" aria-labelledby="trending-searches-title">
        <h2 id="trending-searches-title"><span aria-hidden>🔥</span> Everyone is searching</h2>
        {trending.length ? (
          <div className="trending-search-chips">
            {trending.map((item) => (
              <Link
                href={`/search?q=${encodeURIComponent(item.title)}&category=${category}`}
                className="trending-search-chip"
                key={`${item.type}-${item.id}`}
              >
                <span className="trending-chip-rank">{String(item.rank).padStart(2, "0")}</span>
                <span>{item.title}</span>
              </Link>
            ))}
          </div>
        ) : <p className="search-trending-empty">Trending searches are unavailable right now.</p>}
      </section>

      <nav className="search-categories" aria-label="Search category">
        {CATEGORIES.map((item) => (
          <Link
            key={item.id}
            href={categoryHref(item.id)}
            className={`search-category${category === item.id ? " is-active" : ""}`}
            aria-current={category === item.id ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
