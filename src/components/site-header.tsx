"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeaderSearch } from "@/components/header-search";
import { HeaderNav, HeaderNavFallback } from "@/components/header-nav";

const NO_NAV_PATHS = ["/trending", "/profile", "/downloads"];

function BrandMark() {
  return (
    <img
      src="/shadowplay-logo.svg"
      alt=""
      width={417}
      height={580}
      className="brand-logo"
      aria-hidden
    />
  );
}

export function SiteHeader({ showNav = true }: { showNav?: boolean }) {
  const pathname = usePathname();
  if (pathname === "/profile" || pathname.startsWith("/profile/")) return null;

  const navVisible =
    showNav &&
    !NO_NAV_PATHS.some(
      (path) => pathname === path || pathname.startsWith(`${path}/`),
    );

  return (
    <header className="header">
      <div className="header-top">
        <Link href="/" className="brand" aria-label="Shadow Play home">
          <BrandMark />
          <span className="brand-name">
            SHADOW <span className="brand-accent">PLAY</span>
          </span>
        </Link>

        <HeaderSearch />
      </div>

      {navVisible ? (
        <Suspense fallback={<HeaderNavFallback />}>
          <HeaderNav />
        </Suspense>
      ) : null}
    </header>
  );
}
