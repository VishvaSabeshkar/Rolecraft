import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AnalysisResult } from "@/components/analyze/AnalysisResult";
import { DeleteAnalysisButton } from "@/components/history/DeleteAnalysisButton";
import { ShareControls } from "@/components/history/ShareControls";
import { Highlight } from "@/components/ui/PageHero";
import { formatColomboDateTime } from "@/lib/format";
import { getAnalysis } from "@/lib/services/analysis";
import { getCurrentUser } from "@/lib/services/auth";
import { getShareUrl } from "@/lib/services/share";

export const metadata: Metadata = {
  title: "Saved analysis | RoleCraft",
};

export default async function SavedAnalysisPage({ params }: PageProps<"/history/[id]">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  // Both reads filter by user_id, so they can run at the same time.
  const [analysis, shareUrl] = await Promise.all([
    getAnalysis(user.id, id),
    getShareUrl(user.id, id),
  ]);
  // Bad id, missing or someone else's: one 404 for all three, so nothing is revealed.
  if (!analysis) notFound();

  const title = analysis.jobTitle ?? "Untitled analysis";

  return (
    <main className="flex flex-col gap-4">
      {/* One header card: the analysis on the left, the dark share window on the right. */}
      <section className="grid gap-3 rounded-[32px] bg-soft p-3 shadow-raised lg:grid-cols-[1fr_minmax(0,28rem)]">
        <div className="flex flex-col gap-8 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/history"
              className="inline-flex h-11 items-center gap-2 rounded-full px-1 text-sm font-semibold text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
            >
              <span aria-hidden>←</span>
              All analyses
            </Link>
            <DeleteAnalysisButton id={analysis.id} title={title} />
          </div>

          <div className="flex flex-col items-start gap-4">
            <p className="inline-flex animate-rise items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-medium text-ink-muted shadow-card motion-reduce:animate-none">
              <span aria-hidden className="size-2 rounded-full bg-brand-gradient" />
              {/* One text item, so the pill's gap doesn't add a second space after "Saved". */}
              <span>
                Saved{" "}
                <time dateTime={analysis.createdAt}>
                  {formatColomboDateTime(analysis.createdAt)}
                </time>
              </span>
            </p>
            <h1 className="animate-rise text-4xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance break-words [animation-delay:80ms] motion-reduce:animate-none sm:text-5xl">
              <MarkedTitle text={title} />
            </h1>
            <p className="max-w-md animate-rise text-pretty text-ink-muted [animation-delay:160ms] motion-reduce:animate-none">
              Your match report, saved for later. Share it with a mentor or recruiter, or come back
              to it when you update your CV.
            </p>
          </div>
        </div>

        <ShareControls id={analysis.id} initialUrl={shareUrl} />
      </section>

      <AnalysisResult analysis={analysis} />
    </main>
  );
}

// The lime marker goes behind the last word only, so long titles can still wrap.
function MarkedTitle({ text }: { text: string }) {
  const split = text.lastIndexOf(" ");
  if (split === -1) return <Highlight>{text}</Highlight>;
  return (
    <>
      {text.slice(0, split + 1)}
      <Highlight>{text.slice(split + 1)}</Highlight>
    </>
  );
}
