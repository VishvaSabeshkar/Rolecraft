"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// The account pages. More are added as they're built (Security, Shared links, Your data).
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
] as const;

// Account sidebar links. Desktop: the current item is a white tab that "bites" into the white
// content panel (the two small curved corners are box-shadows on ::before/::after).
// Phones: a row of pills that scrolls sideways.
export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Account">
      <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-1.5 lg:overflow-visible">
        {ITEMS.map(({ href, label, icon }) => {
          const current = pathname === href;
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={`relative flex h-11 items-center gap-3 rounded-full px-4 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime lg:h-12 lg:rounded-l-full lg:rounded-r-none lg:pl-5 ${
                  current
                    ? "bg-surface text-night lg:before:pointer-events-none lg:before:absolute lg:before:-top-5 lg:before:right-0 lg:before:size-5 lg:before:rounded-br-[20px] lg:before:shadow-[6px_6px_0_6px_var(--color-surface)] lg:before:content-[''] lg:after:pointer-events-none lg:after:absolute lg:after:right-0 lg:after:-bottom-5 lg:after:size-5 lg:after:rounded-tr-[20px] lg:after:shadow-[6px_-6px_0_6px_var(--color-surface)] lg:after:content-['']"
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
