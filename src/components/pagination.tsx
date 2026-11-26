import Link from "next/link";
import { cn } from "@/lib/utils";

function pageWindow(current: number, totalPages: number): number[] {
  const span = 5;
  let start = Math.max(1, current - 2);
  const end = Math.min(totalPages, start + span - 1);
  start = Math.max(1, end - span + 1);
  const pages: number[] = [];
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
}

export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const pages = pageWindow(page, totalPages);

  return (
    <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
      <Link
        href={hrefFor(Math.max(1, page - 1))}
        aria-disabled={page === 1}
        className={cn(
          "flex h-9 items-center rounded-full border border-white/10 px-4 text-sm transition",
          page === 1
            ? "pointer-events-none opacity-40"
            : "text-zinc-300 hover:border-amber-400/40 hover:text-amber-300",
        )}
      >
        ← Prev
      </Link>

      {pages[0] > 1 ? <span className="px-1 text-sm text-zinc-600">…</span> : null}

      {pages.map((p) => (
        <Link
          key={p}
          href={hrefFor(p)}
          aria-current={p === page ? "page" : undefined}
          className={cn(
            "flex size-9 items-center justify-center rounded-full border text-sm transition",
            p === page
              ? "brand-gradient border-transparent font-bold text-black"
              : "border-white/10 text-zinc-300 hover:border-amber-400/40 hover:text-amber-300",
          )}
        >
          {p}
        </Link>
      ))}

      {pages[pages.length - 1] < totalPages ? (
        <span className="px-1 text-sm text-zinc-600">…</span>
      ) : null}

      <Link
        href={hrefFor(Math.min(totalPages, page + 1))}
        aria-disabled={page === totalPages}
        className={cn(
          "flex h-9 items-center rounded-full border border-white/10 px-4 text-sm transition",
          page === totalPages
            ? "pointer-events-none opacity-40"
            : "text-zinc-300 hover:border-amber-400/40 hover:text-amber-300",
        )}
      >
        Next →
      </Link>
    </nav>
  );
}
