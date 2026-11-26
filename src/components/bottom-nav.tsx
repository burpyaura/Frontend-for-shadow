"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock3, Download, House, User } from "lucide-react";

const LINK_ITEMS = [
  { key: "home", label: "Home", href: "/", icon: House },
  { key: "recent", label: "Recent", href: "/trending?window=day", icon: Clock3 },
] as const;

const INERT_ITEMS = [
  { key: "downloads", label: "Downloads", icon: Download },
  { key: "profile", label: "Profile", icon: User },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const [inertActive, setInertActive] = useState<string | null>(null);

  const activeKey =
    inertActive ??
    (pathname === "/" ? "home" : pathname.startsWith("/trending") ? "recent" : null);

  return (
    <nav className="bottom-nav" aria-label="Primary">
      {LINK_ITEMS.map(({ key, label, href, icon: Icon }) => (
        <Link key={key} href={href} className={`nav-item${activeKey === key ? " is-active" : ""}`}>
          <Icon className="nav-icon" aria-hidden />
          <span className="nav-label">{label}</span>
          <span className="nav-ind" aria-hidden />
        </Link>
      ))}
      {INERT_ITEMS.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          type="button"
          className={`nav-item${activeKey === key ? " is-active" : ""}`}
          onClick={() => setInertActive(key)}
        >
          <Icon className="nav-icon" aria-hidden />
          <span className="nav-label">{label}</span>
          <span className="nav-ind" aria-hidden />
        </button>
      ))}
    </nav>
  );
}
