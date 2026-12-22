import Image from "next/image";
import Link from "next/link";
import icon from "@/brand/rolecraft-icon.svg";
import logo from "@/brand/rolecraft-logo-horizontal.svg";
import { SectionLink } from "@/components/landing/SectionLink";
import { buttonClass } from "@/components/ui/Button";

const SECTIONS = [
  { id: "how-it-works", label: "How it works" },
  { id: "match-score", label: "Match score" },
  { id: "your-data", label: "Your data" },
] as const;

const NAV_LINK =
  "inline-flex h-11 items-center rounded-full px-4 text-sm font-medium text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald";

// The landing page header. No box: at the top it sits straight on the page. Once you scroll, a
// frosted strip over the full width fades in behind it (scroll-frost in globals.css), so the
// links stay readable over the text. The section links are hidden on phones.
export function LandingHeader() {
  return (
    <header className="sticky top-0 z-20 -mb-18">
      <div
        aria-hidden
        className="absolute inset-0 scroll-frost border-b border-line/80 bg-canvas/80 backdrop-blur-xl"
      />
      <div className="relative mx-auto grid h-18 max-w-content grid-cols-[1fr_auto] items-center px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr]">
        <Link
          href="/"
          className="inline-flex h-11 w-fit items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
        >
          <Image src={logo} alt="RoleCraft home" className="hidden h-9 w-auto sm:block" priority />
          <Image src={icon} alt="RoleCraft home" className="h-9 w-auto sm:hidden" priority />
        </Link>
        <nav aria-label="On this page" className="hidden items-center md:flex">
          {SECTIONS.map((section) => (
            <SectionLink key={section.id} to={section.id} className={NAV_LINK}>
              {section.label}
            </SectionLink>
          ))}
        </nav>
        <nav aria-label="Account" className="flex items-center gap-1 justify-self-end">
          <Link href="/login" prefetch={false} className={NAV_LINK}>
            Log in
          </Link>
          <Link href="/signup" prefetch={false} className={buttonClass("primary", "px-5")}>
            Sign up
          </Link>
        </nav>
      </div>
    </header>
  );
}
