import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AnalysisResult } from "@/components/analyze/AnalysisResult";
import { DeleteAnalysisButton } from "@/components/history/DeleteAnalysisButton";
import { buttonClass } from "@/components/ui/Button";
import { formatColomboDateTime } from "@/lib/format";
import { getAnalysis } from "@/lib/services/analysis";
import { getCurrentUser } from "@/lib/services/auth";

export const metadata: Metadata = {
  title: "Saved analysis | RoleCraft",
};

export default async function SavedAnalysisPage({ params }: PageProps<"/history/[id]">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const analysis = await getAnalysis(user.id, id);
  // Bad id, missing or someone else's: one 404 for all three, so nothing is revealed.
  if (!analysis) notFound();

  return (
    <main className="flex flex-col gap-4">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] bg-soft p-6 shadow-raised sm:p-7">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Saved analysis</h1>
          <p className="text-sm text-ink-muted">
            <time dateTime={analysis.createdAt}>{formatColomboDateTime(analysis.createdAt)}</time>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/history" className={buttonClass("secondary")}>
            <span aria-hidden className="mr-2">
              ←
            </span>
            All analyses
          </Link>
          <DeleteAnalysisButton id={analysis.id} title={analysis.jobTitle ?? "Untitled analysis"} />
        </div>
      </section>

      <AnalysisResult analysis={analysis} />
    </main>
  );
}
