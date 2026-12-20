"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/history", label: "History" },
] as const;

type Href = (typeof LINKS)[number]["href"];

function hrefFor(pathname: string): Href | null {
  return (
    LINKS.find(({ href }) => pathname === href || pathname.startsWith(`${href}/`))?.href ?? null
  );
}

// The private pages' main menu: one dark pill that slides to the page you pick.
// Both links get the same width, so the pill only has to move (translate-x), never resize.
// It moves on click, not when the new page has finished loading, so it feels instant.
// aria-current still follows the real URL, so screen readers say "current page" correctly.
export function AppNav() {
  const pathname = usePathname();
  // Remembers a click until the URL changes; after that the URL decides again.
  const [clicked, setClicked] = useState<{ href: Href; from: string } | null>(null);
  const current = hrefFor(pathname);
  const shown = clicked && clicked.from === pathname ? clicked.href : current;
  const index = LINKS.findIndex(({ href }) => href === shown);

  return (
    <nav aria-label="Main">
      <ul className="relative grid grid-cols-2 rounded-full border border-line bg-surface p-0.5 shadow-card">
        {/* The sliding pill. Hidden on pages that aren't in the menu (e.g. /account later). */}
        <span
          aria-hidden
          className={`absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-night transition-[translate,opacity] duration-500 ease-out motion-reduce:transition-none ${index === 1 ? "translate-x-full" : "translate-x-0"} ${index === -1 ? "opacity-0" : "opacity-100"}`}
        />
        {LINKS.map(({ href, label }, i) => (
          <li key={href} className="relative">
            <Link
              href={href}
              aria-current={href === current ? "page" : undefined}
              onClick={() => setClicked({ href, from: pathname })}
              className={`inline-flex h-11 w-full items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald motion-reduce:transition-none ${i === index ? "text-surface" : "text-ink-muted hover:text-ink"}`}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
