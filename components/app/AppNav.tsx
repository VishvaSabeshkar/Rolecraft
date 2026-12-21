"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type NavLink = { href: string; label: string; short?: string };

// The menu links. `short` is an optional shorter label for phones.
const LINKS: readonly NavLink[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/history", label: "History" },
  { href: "/how-it-works", label: "How it works", short: "Guide" },
];

function hrefFor(pathname: string): string | null {
  return (
    LINKS.find(({ href }) => pathname === href || pathname.startsWith(`${href}/`))?.href ?? null
  );
}

// Main menu inside the floating bar: a lime pill slides to the page you pick.
// All links are the same width, so the pill only moves (one link width per step), never resizes.
// It moves on click (feels instant); aria-current still follows the real URL.
export function AppNav() {
  const pathname = usePathname();
  const [clicked, setClicked] = useState<string | null>(null);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setClicked(null);
  }
  const current = hrefFor(pathname);
  const shown = clicked ?? current;
  const index = LINKS.findIndex(({ href }) => href === shown);

  return (
    <nav aria-label="Main" className="relative">
      {/* The sliding pill sits behind the list (a <ul> may only contain <li>). */}
      <span
        aria-hidden
        style={{
          width: `${100 / LINKS.length}%`,
          transform: `translateX(${Math.max(index, 0) * 100}%)`,
        }}
        className={`absolute inset-y-0 left-0 rounded-full bg-lime transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none ${index === -1 ? "opacity-0" : "opacity-100"}`}
      />
      <ul
        className="relative grid"
        style={{ gridTemplateColumns: `repeat(${LINKS.length}, minmax(0, 1fr))` }}
      >
        {LINKS.map(({ href, label, short }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={href === current ? "page" : undefined}
              onClick={() => setClicked(href)}
              className={`inline-flex h-11 w-full items-center justify-center rounded-full px-3 text-[13px] font-semibold whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald motion-reduce:transition-none sm:px-6 sm:text-sm ${href === shown ? "text-night" : "text-ink-muted hover:text-ink"}`}
            >
              {short ? (
                <>
                  <span className="sm:hidden">{short}</span>
                  <span className="hidden sm:inline">{label}</span>
                </>
              ) : (
                label
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
