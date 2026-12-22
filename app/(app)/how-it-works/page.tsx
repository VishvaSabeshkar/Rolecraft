import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CvIllustration,
  JobIllustration,
  ScoreIllustration,
} from "@/components/guide/Illustrations";
import { Aurora } from "@/components/ui/Aurora";
import { buttonClass } from "@/components/ui/Button";
import { getCurrentUser } from "@/lib/services/auth";

export const metadata: Metadata = { title: "How it works | RoleCraft" };

const STEPS = [
  { href: "#bring", label: "Bring your CV" },
  { href: "#job", label: "Add the job" },
  { href: "#match", label: "See your match" },
  { href: "#grow", label: "Improve & share" },
] as const;

const FAQ = [
  {
    q: "How is the match score worked out?",
    a: "Google's Gemini AI reads your CV and the job advert side by side and checks how well your skills and experience cover what the job asks for. It looks for evidence, not just matching words. Treat the score as a guide, not a promise from an employer.",
  },
  {
    q: "Is my CV saved anywhere?",
    a: "Not by RoleCraft. We only keep the result: the job title, score, skills and tips. Google's AI reads your text to make it, and on the free plan Google may keep and use that text, so leave out personal details.",
  },
  {
    q: "Can I upload my CV as a file?",
    a: "Yes, a Word file ending in .docx. Your browser reads the text out of it and puts it in the CV box. The file itself never leaves your computer. Older .doc files need to be saved as .docx first.",
  },
  {
    q: "How many analyses can I run?",
    a: "Two a day, free. They reset at midnight Sri Lanka time. A failed attempt doesn't count.",
  },
  {
    q: "Who can see a shared link?",
    a: "Anyone you send it to. They see the score, skills and tips, never your name or email. You can stop sharing at any time and the old link stops working straight away.",
  },
  {
    q: "Can I delete everything?",
    a: "Yes. Delete one result from its page, or delete your whole account under Your data. Results are also removed automatically after 12 months.",
  },
] as const;

export default async function HowItWorksPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="flex flex-col gap-24 pb-12">
      {/* 1 · Dark header band. Its wavy bottom edge is cut out with mask-wave (globals.css). */}
      <section className="relative isolate overflow-hidden rounded-t-[40px] bg-night px-6 pt-16 pb-28 text-center text-surface mask-wave sm:px-12">
        <Aurora tone="dark" />
        <p className="mx-auto w-fit rounded-full border border-surface/20 px-4 py-1.5 text-sm font-semibold text-lime">
          How it works
        </p>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-6xl">
          From your CV to <span className="text-lime">clear next steps</span> in about a minute.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-surface/90 sm:text-lg">
          Four simple steps. Nothing to install, and your CV is never stored.
        </p>
        <nav aria-label="Steps" className="mt-8 flex flex-wrap justify-center gap-2">
          {STEPS.map((step, i) => (
            <a
              key={step.href}
              href={step.href}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-surface/20 px-4 text-sm font-semibold transition-colors hover:border-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
            >
              <span className="grid size-6 place-items-center rounded-full bg-lime text-xs text-night">
                {i + 1}
              </span>
              {step.label}
            </a>
          ))}
        </nav>
      </section>

      {/* 2 · Step one: text left, illustration right, a big outlined number. */}
      <section id="bring" className="grid scroll-mt-28 items-center gap-10 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <span
            aria-hidden
            className="text-8xl leading-none font-extrabold text-transparent [-webkit-text-stroke:2px_var(--color-emerald)]"
          >
            01
          </span>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Bring your CV</h2>
          <p className="max-w-md text-pretty text-ink-muted sm:text-lg">
            Paste the text of your CV, or upload it as a Word file. Plain text is all we need: no
            photos or fancy layouts.
          </p>
          <ul className="flex flex-col gap-2 text-sm">
            {[
              "Paste text, or upload a .docx file",
              "Your file is read in your own browser",
              "Your CV is never stored",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="grid size-6 place-items-center rounded-full bg-lime text-xs font-bold"
                >
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <CvIllustration />
      </section>

      {/* 3 · Step two: reversed, on a full-width lime-tint band. */}
      <section
        id="job"
        className="grid scroll-mt-28 items-center gap-10 rounded-[40px] bg-tint px-6 py-14 sm:px-12 md:grid-cols-2"
      >
        <div className="md:col-start-1 md:row-start-1">
          <JobIllustration />
        </div>
        <div className="flex flex-col gap-4 md:col-start-2 md:row-start-1">
          <p className="w-fit rounded-full bg-night px-3 py-1 text-sm font-semibold text-lime">
            Step 2
          </p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Add the job you want
          </h2>
          <p className="max-w-md text-pretty text-ink-muted sm:text-lg">
            Copy the whole job advert, requirements included. The more detail it has, the sharper
            your result. Add the job title too, so you can find it later.
          </p>
        </div>
      </section>

      {/* 4 · Step three: centred, with a dark result preview. */}
      <section id="match" className="flex scroll-mt-28 flex-col items-center gap-8 text-center">
        <div className="flex max-w-2xl flex-col items-center gap-4">
          <span className="text-sm font-bold tracking-widest text-ink-muted uppercase">Step 3</span>
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
            See your match at a glance
          </h2>
          <p className="text-pretty text-ink-muted sm:text-lg">
            In a few seconds you get one score out of 100 and two lists: the skills you already
            show, and the ones the job wants that your CV doesn&apos;t mention yet.
          </p>
        </div>
        <div className="relative isolate flex w-full max-w-3xl flex-col items-center gap-6 overflow-hidden rounded-[32px] bg-night p-8 text-surface shadow-raised sm:flex-row sm:text-left">
          <Aurora tone="dark" />
          <ScoreIllustration />
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              {["Python", "SQL", "Power BI"].map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border-[1.5px] border-emerald px-3 py-1 text-sm font-semibold text-lime"
                >
                  ✓ {skill}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              {["Airflow", "dbt"].map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-dashed border-surface/30 px-3 py-1 text-sm text-surface/90"
                >
                  – {skill}
                </span>
              ))}
            </div>
            <p className="text-sm text-surface/90">A sample result. Yours is based on your CV.</p>
          </div>
        </div>
      </section>

      {/* 5 · Step four: a bento of three different small cards. */}
      <section id="grow" className="flex scroll-mt-28 flex-col gap-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h2 className="max-w-lg text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            <span className="text-ink-muted">Step 4 ·</span> Improve, track and share
          </h2>
          <p className="max-w-sm text-pretty text-ink-muted">
            Every result is saved to your history, so you can come back, compare and keep improving.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-3 md:grid-rows-[auto_auto]">
          <article className="flex flex-col gap-4 rounded-[28px] bg-soft p-6 shadow-card md:row-span-2">
            <h3 className="text-lg font-semibold">3 tips for this job</h3>
            {[
              "Move the skills the job asks for into your summary.",
              "Add a number to one achievement.",
              "Use the job title from the advert.",
            ].map((tip, i) => (
              <p key={tip} className="flex gap-3 rounded-[20px] bg-surface p-4 text-sm shadow-card">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-lime text-xs font-bold">
                  {i + 1}
                </span>
                {tip}
              </p>
            ))}
          </article>
          <article className="relative isolate flex flex-col justify-between gap-6 overflow-hidden rounded-[28px] bg-night p-6 text-surface shadow-card md:col-span-2">
            <Aurora tone="dark" />
            <h3 className="text-lg font-semibold">Watch your scores grow</h3>
            <svg aria-hidden viewBox="0 0 300 70" className="h-20 w-full">
              <polyline
                points="0,60 50,50 100,52 150,38 200,30 250,22 300,8"
                fill="none"
                stroke="#A3E635"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </article>
          <article className="flex flex-col gap-4 rounded-[28px] bg-surface p-6 shadow-card md:col-span-2">
            <h3 className="text-lg font-semibold">Share it with a private link</h3>
            <p className="flex items-center gap-3 rounded-full bg-well px-4 py-2.5 text-sm text-ink-muted">
              <span aria-hidden className="size-2 rounded-full bg-emerald" />
              rolecraft.app/r/7f3c…a9
            </p>
            <p className="text-sm text-ink-muted">
              Mentors and recruiters see your result, never your name or email. Stop sharing
              whenever you like.
            </p>
          </article>
        </div>
      </section>

      {/* 6 · Privacy promises as an open strip (no cards). */}
      <section
        id="your-data"
        aria-labelledby="privacy-heading"
        className="flex scroll-mt-28 flex-col gap-6"
      >
        <h2 id="privacy-heading" className="text-center text-2xl font-semibold tracking-tight">
          Your data stays yours
        </h2>
        <ul className="grid gap-6 border-y border-line/80 py-8 text-center sm:grid-cols-4 sm:divide-x sm:divide-line/80">
          {[
            ["🔒", "We don't keep your CV", "Google's AI reads it for your result"],
            ["💻", "Files stay local", "A .docx is read in your browser"],
            ["🙈", "No names on links", "Shared pages show the result only"],
            ["🗑️", "Delete any time", "Or after 12 months, automatically"],
          ].map(([icon, title, text]) => (
            <li key={title} className="flex flex-col items-center gap-1 px-4">
              <span aria-hidden className="text-2xl">
                {icon}
              </span>
              <span className="font-semibold">{title}</span>
              <span className="text-sm text-ink-muted">{text}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 7 · FAQ: heading left, native accordions right (keyboard-friendly, no script). */}
      <section className="grid gap-8 md:grid-cols-[minmax(0,20rem)_1fr]">
        <div className="flex flex-col gap-3">
          <h2 className="text-3xl font-semibold tracking-tight">Questions, answered</h2>
          <p className="text-ink-muted">
            Anything else? Read{" "}
            <Link href="/privacy" className="text-link underline underline-offset-2">
              how we handle your data
            </Link>
            .
          </p>
        </div>
        <div className="divide-y divide-line/80 border-y border-line/80">
          {FAQ.map((item) => (
            <details key={item.q} className="group py-1">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-[16px] px-2 font-semibold focus-visible:outline-2 focus-visible:outline-emerald [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-lg shadow-card transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                >
                  +
                </span>
              </summary>
              <p className="px-2 pb-5 text-pretty text-ink-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 8 · Closing call to action. */}
      <section className="flex flex-col items-center gap-6 text-center">
        <h2 className="max-w-xl text-4xl font-semibold tracking-tight text-balance">
          Ready to see how well you fit?
        </h2>
        <Link href="/dashboard" className={buttonClass("accent", "group h-12 px-8 text-base")}>
          Analyze your CV
          <span
            aria-hidden
            className="ml-2 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
          >
            →
          </span>
        </Link>
      </section>
    </main>
  );
}
