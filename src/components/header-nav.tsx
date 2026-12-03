"use client";

import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, isActivePath } from "@/lib/nav";

export function HeaderNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <nav className="main-nav" aria-label="Primary">
      {NAV_ITEMS.map(({ key, label, href }) => {
        const active = isActivePath(pathname, href, searchParams);
        return (
          <Link
            key={key}
            href={href}
            className={cn("nav-link", active && "is-active")}
            aria-current={active ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function HeaderNavFallback() {
  return (
    <nav className="main-nav" aria-label="Primary">
      {NAV_ITEMS.map(({ key, label, href }) => (
        <Link key={key} href={href} className="nav-link">
          {label}
        </Link>
      ))}
    </nav>
  );
}
