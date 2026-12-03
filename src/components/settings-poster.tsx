"use client";

import Image from "next/image";
import { posterUrl } from "@/lib/tmdb-shared";
import { useSettings } from "@/lib/library";

export function SettingsPoster({ path, title, sizes, className }: { path: string | null | undefined; title: string; sizes: string; className?: string }) {
  const settings = useSettings();
  const src = posterUrl(path, settings?.dataSaver ? "w185" : "w342");
  return src ? <Image src={src} alt={title} fill sizes={sizes} className={className} /> : <span className="poster-fallback">{title}</span>;
}
