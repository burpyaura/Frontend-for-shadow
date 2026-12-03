"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { clearListStates } from "@/lib/list-state";

export function GenreChipLink({
  href,
  basePath,
  className,
  children,
}: {
  href: string;
  basePath: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() => {
        clearListStates(`${basePath}?`);
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }}
    >
      {children}
    </Link>
  );
}
