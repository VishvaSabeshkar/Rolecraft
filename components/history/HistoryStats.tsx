import type { AnalysisSummary } from "@/lib/services/analysis";

// The small dark strip in the History header: how many analyses are saved and the best score.
// Worked out from the list the page already loaded, so it costs no extra query.
export function HistoryStats({ items }: { items: AnalysisSummary[] }) {
  const best = items.length > 0 ? Math.max(...items.map((item) => item.score)) : null;

  return (
    <div className="flex flex-col gap-2">
      <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-[20px] bg-night px-5 py-3 text-surface">
        <div className="flex items-baseline gap-2">
          <dt className="text-sm text-surface/90">Saved</dt>
          <dd className="text-lg font-semibold tabular-nums">{items.length}</dd>
        </div>
        <div className="flex items-baseline gap-2">
          <dt className="text-sm text-surface/90">Best match</dt>
          <dd className="text-lg font-semibold tabular-nums">
            {best === null ? "–" : `${best}/100`}
          </dd>
        </div>
      </dl>
      <p className="pl-1 text-xs text-ink-muted">Times in Sri Lanka time · kept for 12 months</p>
    </div>
  );
}
