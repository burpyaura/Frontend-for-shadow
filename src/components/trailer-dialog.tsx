"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Video } from "@/lib/tmdb-shared";

export function TrailerButton({ videos }: { videos?: { results: Video[] } }) {
  const [open, setOpen] = useState(false);

  const trailer =
    videos?.results?.find(
      (video) => video.site === "YouTube" && video.type === "Trailer" && video.official,
    ) ??
    videos?.results?.find((video) => video.site === "YouTube" && video.type === "Trailer") ??
    videos?.results?.find((video) => video.site === "YouTube" && video.type === "Teaser");

  if (!trailer) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="trailer-trigger flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white backdrop-blur transition hover:border-white/30 hover:bg-white/10"
      >
        <Play className="size-4 fill-current" />
        Play trailer
      </button>
      <DialogContent
        className="trailer-dialog max-w-3xl overflow-hidden rounded-2xl border-white/10 bg-black/95 p-0"
        showCloseButton
      >
        <DialogTitle className="sr-only">Trailer</DialogTitle>
        <div className="aspect-video w-full">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0`}
            title={trailer.name}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
