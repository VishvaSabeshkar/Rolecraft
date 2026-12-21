import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnalysisResult } from "@/components/analyze/AnalysisResult";
import { Aurora } from "@/components/ui/Aurora";
import { buttonClass } from "@/components/ui/Button";
import { LogoPill } from "@/components/ui/LogoPill";
import { MarkedTitle } from "@/components/ui/PageHero";
import { resolveShareToken } from "@/lib/services/share";

// Kept out of search results by the X-Robots-Tag header in next.config.ts (security.md §6).
export const metadata: Metadata = {
  title: "Shared CV match | RoleCraft",
};

// Public, read-only report. No login and no proxy.ts check: the signed token is the key.
// Rendered on the server for every visit, so a revoked link stops working at once.
export default async function SharedReportPage({ params }: PageProps<"/r/[token]">) {
  const { token } = await params;
  const report = await resolveShareToken(token);
  // Bad signature, unknown id or revoked: one 404 for all three.
  if (!report) notFound();

  const title = report.jobTitle ?? "CV match report";

  return (
    <div className="relative isolate mx-auto flex max-w-content flex-col gap-4 px-4 py-6 sm:px-6 sm:py-8">
      <Aurora className="fixed inset-0" />
      <header>
        <LogoPill />
      </header>

      <main className="flex flex-col gap-4">
        {/* Same header family as /history/[id]: the report on the left, a dark window on the right. */}
        <section className="grid gap-3 rounded-[32px] bg-soft p-3 shadow-raised lg:grid-cols-[1fr_minmax(0,24rem)]">
          <div className="flex flex-col items-start gap-4 p-4 sm:p-6">
            <p className="inline-flex animate-rise items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-medium text-ink-muted shadow-card motion-reduce:animate-none">
              <span aria-hidden className="size-2 rounded-full bg-brand-gradient" />
              Shared report · read-only
            </p>
            <h1 className="animate-rise text-4xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance break-words [animation-delay:80ms] motion-reduce:animate-none sm:text-5xl">
              <MarkedTitle text={title} />
            </h1>
            <p className="max-w-md animate-rise text-pretty text-ink-muted [animation-delay:160ms] motion-reduce:animate-none">
              How one CV matches one job description: the score, the skills that match, the ones
              that are missing, and three tips.
            </p>
          </div>

          <aside className="relative isolate flex flex-col justify-center gap-4 overflow-hidden rounded-[24px] bg-night p-6 text-surface sm:p-7">
            <Aurora tone="dark" />
            <h2 className="text-lg font-semibold">See your own match</h2>
            <p className="text-sm text-pretty text-surface/90">
              Paste your CV and a job description. Get your score, missing skills and tips in
              seconds. Free, 2 analyses a day.
            </p>
            <Link href="/signup" className={buttonClass("accent")}>
              Check your own CV
            </Link>
          </aside>
        </section>

        {/* Only report content reaches this page: no name, email or user id (security.md §6). */}
        <AnalysisResult analysis={{ ...report, jobTitle: title }} />
      </main>
    </div>
  );
}
