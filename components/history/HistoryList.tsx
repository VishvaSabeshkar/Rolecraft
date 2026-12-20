import Link from "next/link";
import { formatColomboDateTime } from "@/lib/format";
import type { AnalysisSummary } from "@/lib/services/analysis";

// All saved analyses in one soft card, one row each, with thin lines between rows.
// Each row is one link (one Tab stop, one big click target) and turns white on hover.
// The bar under the title shows the score at a glance.
export function HistoryList({ items }: { items: AnalysisSummary[] }) {
  return (
    <section
      aria-label="Saved analyses"
      className="rounded-[32px] bg-soft p-2 shadow-raised sm:p-3"
    >
      <ul className="divide-y divide-line/80">
        {items.map((item, index) => (
          <li
            key={item.id}
            className="animate-rise py-1 motion-reduce:animate-none"
            // Gentle stagger for the first rows only, so long lists don't wait.
            style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
          >
            <Link
              href={`/history/${item.id}`}
              className="group flex items-center gap-4 rounded-[24px] p-3 pr-5 transition-colors duration-200 ease-out hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald motion-reduce:transition-none sm:gap-5"
            >
              <span className="grid size-14 shrink-0 place-items-center rounded-[18px] bg-night text-xl font-extrabold tracking-tight text-surface tabular-nums">
                <span className="sr-only">Score </span>
                {item.score}
              </span>

              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="truncate text-lg font-semibold">
                  {item.jobTitle ?? "Untitled analysis"}
                </span>
                {/* Phones: bar, then date below it. Wider: side by side. */}
                <span className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                  <span aria-hidden className="h-1.5 w-full max-w-48 rounded-full bg-line">
                    <span
                      className="block h-full rounded-full bg-brand-gradient"
                      style={{ width: `${item.score}%` }}
                    />
                  </span>
                  <time dateTime={item.createdAt} className="text-sm text-ink-muted sm:shrink-0">
                    {formatColomboDateTime(item.createdAt)}
                  </time>
                </span>
              </span>

              <span
                aria-hidden
                className="text-xl text-ink-muted transition-transform duration-200 ease-out group-hover:translate-x-1 group-hover:text-ink motion-reduce:transition-none"
              >
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
