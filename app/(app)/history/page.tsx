import type { Metadata } from "next";
import { redirect } from "next/navigation";
import photo from "@/assets/history-hero.webp";
import { HistoryEmpty } from "@/components/history/HistoryEmpty";
import { HistoryList } from "@/components/history/HistoryList";
import { HistoryStats } from "@/components/history/HistoryStats";
import { ScoreTrend } from "@/components/history/ScoreTrend";
import { Highlight, PageHero } from "@/components/ui/PageHero";
import { formatColomboDateTime } from "@/lib/format";
import { listAnalyses } from "@/lib/services/analysis";
import { getCurrentUser } from "@/lib/services/auth";

export const metadata: Metadata = {
  title: "History | RoleCraft",
};

// ?deleted=1 is added after a delete, so the page can confirm it (also read out by screen readers).
export default async function HistoryPage({ searchParams }: PageProps<"/history">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [items, { deleted }] = await Promise.all([listAnalyses(user.id), searchParams]);

  return (
    <main className="flex flex-col gap-8">
      <PageHero
        priority
        photo={photo}
        eyebrow="Your history"
        title={
          <>
            See how far <Highlight>you&apos;ve come.</Highlight>
          </>
        }
        description="Every analysis in one place. Revisit past matches, watch your scores grow, and keep moving towards your next role."
        meta={<HistoryStats items={items} />}
        // Two or more analyses: the score trend replaces the photo.
        aside={items.length >= 2 ? <ScoreTrend items={items} /> : undefined}
      />

      <p role="status" className="empty:hidden">
        {deleted === "1" && (
          <span className="inline-flex animate-fade-in rounded-full border-[1.5px] border-emerald bg-surface px-4 py-2 text-sm font-semibold text-success motion-reduce:animate-none">
            Analysis deleted.
          </span>
        )}
      </p>

      {items.length > 0 ? (
        <HistoryList
          items={items.map((item) => ({ ...item, date: formatColomboDateTime(item.createdAt) }))}
        />
      ) : (
        <HistoryEmpty />
      )}
    </main>
  );
}
