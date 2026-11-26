"use client";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-32 text-center">
      <div className="brand-gradient flex size-14 items-center justify-center rounded-2xl text-2xl font-black text-black">
        !
      </div>
      <h1 className="text-2xl font-bold text-white">Something went wrong</h1>
      <p className="text-sm leading-relaxed text-zinc-400">
        We couldn’t reach the movie database just now. Give it another shot in a
        moment.
      </p>
      <Button
        onClick={reset}
        className="brand-gradient h-11 rounded-full px-6 text-sm font-bold text-black hover:brightness-110"
      >
        Try again
      </Button>
    </div>
  );
}
