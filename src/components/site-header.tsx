"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { SearchOverlay } from "@/components/search-overlay";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/movies", label: "Movies" },
  { href: "/tv", label: "Series" },
  { href: "/anime", label: "Anime" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "/" && !searchOpen) {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA" && !target?.isContentEditable) {
          event.preventDefault();
          setSearchOpen(true);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 border-b transition-colors duration-300",
          scrolled
            ? "border-white/5 bg-[#07070a]/85 backdrop-blur-xl"
            : "border-transparent bg-gradient-to-b from-black/70 to-transparent",
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5">
            <span className="brand-gradient flex size-8 items-center justify-center rounded-lg shadow-lg shadow-amber-500/20">
              <Clapperboard className="size-4 text-black" strokeWidth={2.5} />
            </span>
            <span className="hidden text-sm font-bold uppercase tracking-[0.22em] text-white sm:block">
              Shadow<span className="brand-text">Play</span>
            </span>
          </Link>

          <nav className="no-scrollbar -mx-1 flex flex-1 items-center gap-1 overflow-x-auto px-1">
            {NAV.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative shrink-0 rounded-full px-3 py-1.5 text-sm transition-colors",
                    active
                      ? "font-semibold text-white"
                      : "text-zinc-400 hover:text-white",
                  )}
                >
                  {link.label}
                  {active ? (
                    <span className="brand-gradient absolute inset-x-3 -bottom-px h-0.5 rounded-full" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-9 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 text-sm text-zinc-400 transition hover:border-white/20 hover:text-white sm:pr-2"
            aria-label="Open search"
          >
            <Search className="size-4" />
            <span className="hidden text-left sm:block sm:w-36 lg:w-44">Search…</span>
            <kbd className="hidden rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-zinc-500 sm:block">
              /
            </kbd>
          </button>
        </div>
      </header>
      <SearchOverlay open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
