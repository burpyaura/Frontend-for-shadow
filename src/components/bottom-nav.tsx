"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Clapperboard, Download, House, LibraryBig } from "lucide-react";

const NAV_ITEMS = [
  { key: "home", label: "Home", href: "/", icon: House, match: (path: string) => path === "/" },
  { key: "short-drama", label: "Short Drama", href: "/short-drama", icon: Clapperboard, match: (path: string) => path.startsWith("/short-drama") },
  { key: "downloads", label: "Downloads", href: "/downloads", icon: Download, match: (path: string) => path.startsWith("/downloads") },
  { key: "profile", label: "Library", href: "/profile", icon: LibraryBig, match: (path: string) => path.startsWith("/profile") },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const [selection, setSelection] = useState(0);

  return (
    <nav className="bottom-nav" aria-label="Primary">
      {NAV_ITEMS.map(({ key, label, href, icon: Icon, match }) => {
        const active = match(pathname);
        return (
          <Link
            key={key}
            href={href}
            className={`nav-item${active ? " is-active" : ""}`}
            aria-current={active ? "page" : undefined}
            onClick={() => setSelection((value) => value + 1)}
          >
            <Icon key={`${key}-${active}-${selection}`} className="nav-icon" aria-hidden />
            <span className="nav-label">{label}</span>
            <span className="nav-ind" aria-hidden />
          </Link>
        );
      })}
    </nav>
  );
}
