"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

// The account pages. More are added as they're built (Shared links, Your data).
const ITEMS = [
  {
    href: "/account",
    label: "Profile",
    icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0",
  },
  {
    href: "/account/security",
    label: "Security",
    icon: "M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z",
  },
  {
    href: "/account/sharing",
    label: "Shared links",
    icon: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  },
  {
    href: "/account/data",
    label: "Your data",
    icon: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  },
] as const;

const BITE =
  "before:pointer-events-none before:absolute before:-top-5 before:right-0 before:size-5 before:rounded-br-[20px] before:shadow-[6px_6px_0_6px_var(--color-surface)] before:content-[''] after:pointer-events-none after:absolute after:right-0 after:-bottom-5 after:size-5 after:rounded-tr-[20px] after:shadow-[6px_-6px_0_6px_var(--color-surface)] after:content-['']";

// Account sidebar links.
// Desktop: ONE white tab slides up and down to the page you pick (500 ms ease-out, like the
// nav bar pill). Every row is the same height (48 px + 6 px gap), so it only has to move.
// It moves on click (feels instant); aria-current always follows the real URL.
// Phones: a row of pills that scrolls sideways (no slide there).
export function AccountNav() {
  const pathname = usePathname();
  // The link just clicked, so the highlight can move before the next page has loaded.
  const [clicked, setClicked] = useState<string | null>(null);
  // Forget that click as soon as the URL changes (a finished click, or Back/Forward):
  // from then on the real URL decides. Adjusting state during render is React's
  // recommended way to reset state when a value changes (no extra effect needed).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setClicked(null);
  }
  const current = ITEMS.find(({ href }) => href === pathname)?.href ?? null;
  const shown = clicked ?? current;
  const index = ITEMS.findIndex(({ href }) => href === shown);

  return (
    <nav aria-label="Account" className="relative">
      {/* The sliding tab sits behind the list (a <ul> may only contain <li>). Desktop only. */}
      <span
        aria-hidden
        style={{ transform: `translateY(calc(${Math.max(index, 0)} * (100% + 0.375rem)))` }}
        className={`absolute inset-x-0 top-0 hidden h-12 rounded-l-full bg-surface transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none lg:block ${BITE} ${index === -1 ? "opacity-0" : "opacity-100"}`}
      />
      <ul className="relative flex gap-1 overflow-x-auto lg:flex-col lg:gap-1.5 lg:overflow-visible">
        {ITEMS.map(({ href, label, icon }) => {
          const active = href === shown;
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={href === current ? "page" : undefined}
                onClick={() => setClicked(href)}
                className={`flex h-11 items-center gap-3 rounded-full px-4 text-sm font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime motion-reduce:transition-none lg:h-12 lg:rounded-l-full lg:rounded-r-none lg:pl-5 ${
                  active
                    ? "bg-surface text-night lg:bg-transparent"
                    : "text-surface/90 hover:bg-surface/10 hover:text-surface"
                }`}
              >
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  className="size-[18px] shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={icon} />
                </svg>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
