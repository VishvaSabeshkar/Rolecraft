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

export default async function HistoryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const items = await listAnalyses(user.id);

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
