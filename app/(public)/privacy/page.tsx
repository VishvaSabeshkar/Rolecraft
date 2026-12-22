import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Aurora } from "@/components/ui/Aurora";
import { buttonClass } from "@/components/ui/Button";
import { LogoPill } from "@/components/ui/LogoPill";
import { Highlight } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Privacy | RoleCraft",
  description:
    "What RoleCraft keeps, what it never keeps, and what Google Gemini does with your text.",
  robots: { index: false },
};

const LAST_UPDATED = { iso: "2026-12-22", text: "22 December 2026" };

// Must match the real code: lib/db/schema.ts, lib/services/analysis.ts (12 months, 7 days)
// and lib/db/queries/login-attempts.ts (24 hours). Change this list when those change.
const KEPT = [
  {
    what: "Your account",
    detail:
      "Name, email, avatar emoji and a bcrypt hash of your password. Never the password itself.",
    time: "Until you delete it",
  },
  {
    what: "Your results",
    detail: "Job title, score, skills, tips and any share link you create.",
    time: "12 months",
  },
  {
    what: "Daily count",
    detail: "How many analyses you ran each day, to apply the free limit.",
    time: "7 days",
  },
  {
    what: "Sign-in protection",
    detail:
      "Failed logins and new signups, with a scrambled version of your IP address. This stops password guessing.",
    time: "About 24 hours",
  },
] as const;

const NEVER_KEPT = [
  "The text of your CV",
  "The job description",
  "Word files (your browser reads them, they are never uploaded)",
  "Your real IP address in our database",
] as const;

// Public and static: it never reads the session, so everyone sees the same page.
export default function PrivacyPage() {
  return (
    <div className="relative isolate mx-auto flex max-w-content flex-col gap-10 px-4 py-6 sm:px-6 sm:py-8">
      <Aurora className="fixed inset-0" />
      <header className="flex items-center justify-between gap-2">
        <LogoPill />
        {/* "replace" leaves this page out of the browser history, so Back goes to the page before it. */}
        <nav aria-label="Main" className="flex items-center gap-1">
          <Link
            href="/"
            replace
            className="inline-flex h-11 items-center rounded-full px-4 text-sm font-medium text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
          >
            Home
          </Link>
          <Link
            href="/dashboard"
            replace
            prefetch={false}
            className={buttonClass("secondary", "px-5")}
          >
            Open RoleCraft
          </Link>
        </nav>
      </header>

      <main className="flex flex-col gap-14 pb-12">
        <section className="flex flex-col items-start gap-5 pt-4 md:pt-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-medium text-ink-muted shadow-card">
            <span aria-hidden className="size-2 rounded-full bg-brand-gradient" />
            <span>
              Privacy · updated <time dateTime={LAST_UPDATED.iso}>{LAST_UPDATED.text}</time>
            </span>
          </p>
          <h1 className="max-w-3xl text-4xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-5xl lg:text-6xl">
            We keep your results, <Highlight>not your CV.</Highlight>
          </h1>
          <p className="max-w-xl text-pretty text-ink-muted sm:text-lg">
            RoleCraft is a student portfolio project. This page says in plain words what happens to
            your data.
          </p>
        </section>

        {/* The one thing people must not miss, so it gets the only dark panel. */}
        <section
          aria-labelledby="gemini"
          className="relative isolate grid gap-6 overflow-hidden rounded-[32px] bg-night p-6 text-surface shadow-raised sm:p-10 md:grid-cols-[minmax(0,20rem)_1fr] md:gap-12"
        >
          <Aurora tone="dark" />
          <div className="flex flex-col gap-3">
            <p className="w-fit rounded-full bg-lime px-3 py-1 text-xs font-bold text-night">
              Read this first
            </p>
            <h2 id="gemini" className="text-2xl font-semibold tracking-tight text-balance">
              Google&apos;s AI reads your text
            </h2>
          </div>
          <div className="flex flex-col gap-4 text-pretty text-surface/90">
            <p>
              When you press Analyze, your CV text, the job title and the job description go to
              Google Gemini, which writes your result.
            </p>
            <p>
              We use the free version of Gemini. On that plan Google may use the text and the result
              to improve its products, and human reviewers may read them. Google says it removes the
              link to our account before a reviewer sees anything. We can&apos;t delete text that
              Google has received.
            </p>
            <p className="font-semibold text-surface">
              So before you paste, take out your name, phone number, address, ID numbers and
              anything else you want to keep private. Your score doesn&apos;t need them.
            </p>
            <p>
              <a
                href="https://ai.google.dev/gemini-api/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm text-lime underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
              >
                Read Google&apos;s Gemini API terms
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          </div>
        </section>

        <div className="flex flex-col divide-y divide-line/80 border-y border-line/80">
          <Row title="What we keep, and for how long">
            <dl className="flex flex-col gap-5">
              {KEPT.map((item) => (
                <div key={item.what} className="grid gap-x-6 gap-y-1 sm:grid-cols-[1fr_auto]">
                  <dt className="font-semibold text-ink">{item.what}</dt>
                  <dd className="w-fit text-sm font-semibold text-success sm:text-right">
                    {item.time}
                  </dd>
                  <dd className="sm:col-span-2">{item.detail}</dd>
                </div>
              ))}
            </dl>
            <p className="text-sm">
              Old rows are cleared when the app is next used, so they can stay a little longer on
              quiet days.
            </p>
          </Row>

          <Row title="What we never keep">
            <ul className="flex flex-col gap-2.5">
              {NEVER_KEPT.map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden>–</span>
                  {item}
                </li>
              ))}
            </ul>
          </Row>

          <Row title="Who else handles your data">
            <p>
              <Strong>Google Gemini</Strong> writes the results. <Strong>Neon</Strong> stores the
              database, in Singapore. <Strong>Vercel</Strong> runs the website and, like any web
              host, sees your IP address when you visit.
            </p>
            <p>We don&apos;t sell your data, show ads or use analytics.</p>
          </Row>

          <Row title="Shared links">
            <p>
              Results are private until you create a link. Anyone with the link sees the job title,
              score, skills and tips, but not your name or email. Stop sharing and the link stops
              working straight away.
            </p>
          </Row>

          <Row title="Cookies">
            <p>
              Just one, called <code className="text-sm text-ink">rc_session</code>. It keeps you
              logged in for up to 7 days. There are no tracking cookies.
            </p>
          </Row>

          <Row title="Your choices">
            <p>
              Open{" "}
              <Link href="/account/data" replace prefetch={false} className={linkClass}>
                Your data
              </Link>{" "}
              to download your profile, results and active share links, or to delete the account
              with all its results and links. You can also delete one result from its own page.
            </p>
            <p>
              There is no password recovery in this demo. If you forget your password, you
              can&apos;t open the account to delete it, but its results are still removed after 12
              months.
            </p>
          </Row>

          <Row title="Who can use RoleCraft">
            <p>
              RoleCraft is for people aged 18 or over. Because of Google&apos;s rules for the free
              plan, it isn&apos;t offered to people in the European Economic Area, Switzerland or
              the United Kingdom.
            </p>
          </Row>

          <Row title="Questions">
            <p>
              Ask on{" "}
              <a
                href="https://github.com/VishvaSabeshkar/Rolecraft/issues"
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                GitHub
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              . Questions there are public, so leave out personal details.
            </p>
          </Row>
        </div>
      </main>
    </div>
  );
}

const linkClass =
  "rounded-sm text-link underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald";

function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-ink">{children}</strong>;
}

// One topic: heading left, text right, a thin line between topics (no boxes).
function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 py-8 md:grid-cols-[minmax(0,20rem)_1fr] md:gap-12">
      <h2 className="text-xl font-semibold tracking-tight text-balance">{title}</h2>
      <div className="flex max-w-2xl flex-col gap-4 text-pretty text-ink-muted">{children}</div>
    </section>
  );
}
