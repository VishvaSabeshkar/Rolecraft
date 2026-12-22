import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import icon from "@/brand/rolecraft-icon.svg";
import logo from "@/brand/rolecraft-logo-horizontal.svg";
import stackedLogo from "@/brand/rolecraft-logo-stacked.svg";
import {
  ArtDefs,
  HeroArt,
  LockArt,
  PasteArt,
  ScanArt,
  ScoreArt,
} from "@/components/landing/FlatArt";
import { Aurora } from "@/components/ui/Aurora";
import { buttonClass } from "@/components/ui/Button";
import { Highlight } from "@/components/ui/PageHero";

// What Google shows for RoleCraft. The only page that may appear in search results (PRD §6).
export const metadata: Metadata = {
  title: "CV and Job Description Match Score | RoleCraft",
  description:
    "Free CV checker: match your CV to a job description, get a resume match score, see the missing skills in your CV and 3 tips to tailor it to the job.",
  // The one official address, so copies like /?ref=x count as the same page.
  alternates: { canonical: "/" },
};

const HEADING =
  "text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-4xl lg:text-5xl";
const TEXT = "max-w-md text-pretty text-ink-muted sm:text-lg";
const LINK =
  "inline-flex h-11 items-center rounded-sm text-link underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald";

// The landing page. Static: it never reads the session, so everyone gets the same fast page.
// "Analyze free" always goes to /dashboard; proxy.ts sends logged-out visitors on to /login.
export default function HomePage() {
  return (
    <div className="relative isolate">
      {/* Weaker on phones, where the glow covers the whole screen and text must stay readable. */}
      <Aurora className="fixed inset-0 opacity-50 md:opacity-100" />
      <ArtDefs />
      {/* The bar floats over the page: the negative margin lets the hero start at the very top. */}
      <header className="sticky top-3 z-20 mx-auto -mb-17 max-w-content px-4 pt-3 sm:px-6">
        <div className="flex items-center justify-between gap-2 rounded-full border border-surface/70 bg-surface/75 p-1.5 shadow-card backdrop-blur-xl">
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-full px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald sm:px-4"
          >
            <Image
              src={logo}
              alt="RoleCraft home"
              className="hidden h-7 w-auto sm:block"
              priority
            />
            <Image src={icon} alt="RoleCraft home" className="h-8 w-auto sm:hidden" priority />
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1">
            <Link
              href="/login"
              prefetch={false}
              className="inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold transition-colors hover:bg-well focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
            >
              Log in
            </Link>
            <Link href="/signup" prefetch={false} className={buttonClass("primary")}>
              Sign up
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative pt-16 md:pt-0">
        {/* The big faded word behind the hero. Decorative. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 hidden h-dvh overflow-hidden md:block"
        >
          <span className="absolute top-[57%] right-[3vw] text-[23vw] leading-none font-extrabold tracking-[-0.06em] text-surface/70 select-none">
            match
          </span>
        </div>
        <Section art={<HeroArt />}>
          <h1 className="text-5xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance sm:text-6xl lg:text-7xl">
            Match your CV to <Highlight>any job</Highlight>
          </h1>
          <p className={TEXT}>
            Paste your CV and a job description. In about a minute you get a match score, your
            missing skills and 3 tips.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <AnalyzeLink />
            <a href="#paste" className={buttonClass("secondary", "h-12 text-base")}>
              See how it works
            </a>
          </div>
          <p className="text-sm text-ink-muted">Free account, 2 analyses a day.</p>
        </Section>

        <Section id="paste" textRight art={<PasteArt />}>
          <h2 className={HEADING}>Paste your CV and the job description</h2>
          <p className={TEXT}>
            Copy in the text, or pick a Word file and your browser reads it for you. For a fair CV
            and job description match, include the whole advert, requirements and all.
          </p>
        </Section>

        <Section textRight art={<ScanArt />}>
          <h2 className={HEADING}>Find the missing skills in your CV</h2>
          <p className={TEXT}>
            Google&apos;s Gemini AI reads both side by side. It looks for evidence, not just
            matching words, then sorts the skills into the ones you show and the ones the job still
            wants.
          </p>
        </Section>

        <Section art={<ScoreArt />}>
          <h2 className={HEADING}>Get your resume match score</h2>
          <p className={TEXT}>
            One number out of 100, and 3 tips to tailor your CV to the job description.
          </p>
          <div className="max-w-md border-l-2 border-emerald pl-5">
            <h3 className="font-semibold">Is this an ATS CV checker?</h3>
            <p className="mt-1 text-pretty text-ink-muted">
              Not exactly. Employers use many different ATS programs, and RoleCraft doesn&apos;t
              copy any of them. It shows how well your CV covers one job, so you can close the gaps
              before you apply.
            </p>
          </div>
        </Section>

        <Section art={<LockArt />}>
          <h2 className={HEADING}>We keep your result, not your CV</h2>
          <p className={TEXT}>
            Your result stays private unless you share its link, and you can delete it any time.
            Google&apos;s AI does read your text and may keep it, so take out your name, phone and
            address first.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <AnalyzeLink />
            <Link href="/privacy" className={LINK}>
              How we handle your data
            </Link>
          </div>
        </Section>
      </main>

      <footer className="border-t border-line/80 bg-canvas/70">
        <div className="mx-auto flex max-w-content flex-col items-center gap-6 px-4 py-10 text-sm text-ink-muted sm:px-6 md:flex-row md:justify-between">
          <Image src={stackedLogo} alt="RoleCraft" className="h-20 w-auto" />
          <p className="max-w-xs text-center text-pretty md:text-left">
            A student portfolio project by Sabeshkar. For people aged 18 or over.
          </p>
          <nav aria-label="Footer" className="flex gap-6">
            <Link href="/privacy" className={LINK}>
              Privacy
            </Link>
            <a
              href="https://github.com/VishvaSabeshkar/Rolecraft"
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              Code on GitHub<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

// One part of the story: text on one side, picture on the other. On phones the picture
// goes below the text.
type SectionProps = { id?: string; textRight?: boolean; art: ReactNode; children: ReactNode };

function Section({ id, textRight = false, art, children }: SectionProps) {
  return (
    <section
      id={id}
      className="flex scroll-mt-16 items-center py-14 md:min-h-dvh md:scroll-mt-0 md:py-24"
    >
      <div className="mx-auto grid w-full max-w-content items-center gap-10 px-4 sm:px-6 md:grid-cols-2 md:gap-16">
        <div className={`flex flex-col items-start gap-5 ${textRight ? "md:order-2 md:pl-8" : ""}`}>
          {children}
        </div>
        <div>{art}</div>
      </div>
    </section>
  );
}

function AnalyzeLink() {
  return (
    <Link
      href="/dashboard"
      prefetch={false}
      className={buttonClass("accent", "group h-12 px-8 text-base")}
    >
      Analyze free
      <span
        aria-hidden
        className="ml-2 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
      >
        →
      </span>
    </Link>
  );
}
