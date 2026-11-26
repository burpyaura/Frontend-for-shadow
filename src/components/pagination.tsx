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
    <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <Link
        href={hrefFor(Math.max(1, page - 1))}
        aria-disabled={page === 1}
        className={cn(
          "pagination-link flex h-8 items-center rounded-full border border-white/10 px-3 text-xs transition",
          page === 1
            ? "pointer-events-none opacity-40"
            : "text-zinc-400 hover:border-[rgba(232,23,79,0.35)] hover:text-white",
        )}
      >
        ← Prev
      </Link>

      {pages[0] > 1 ? <span className="px-1 text-xs text-zinc-600">…</span> : null}

      {pages.map((p) => (
        <Link
          key={p}
          href={hrefFor(p)}
          aria-current={p === page ? "page" : undefined}
          className={cn(
            "pagination-link flex size-8 items-center justify-center rounded-full border text-xs transition",
            p === page
              ? "brand-gradient border-transparent font-bold text-white shadow-[0_8px_18px_-6px_rgba(232,23,79,0.6)]"
              : "border-white/10 text-zinc-400 hover:border-[rgba(232,23,79,0.35)] hover:text-white",
          )}
        >
          {p}
        </Link>
      ))}

      {pages[pages.length - 1] < totalPages ? (
        <span className="px-1 text-xs text-zinc-600">…</span>
      ) : null}

      <Link
        href={hrefFor(Math.min(totalPages, page + 1))}
        aria-disabled={page === totalPages}
        className={cn(
          "pagination-link flex h-8 items-center rounded-full border border-white/10 px-3 text-xs transition",
          page === totalPages
            ? "pointer-events-none opacity-40"
            : "text-zinc-400 hover:border-[rgba(232,23,79,0.35)] hover:text-white",
        )}
      >
        Next →
      </Link>
    </nav>
  );
}
