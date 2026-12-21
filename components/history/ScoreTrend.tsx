import { Aurora } from "@/components/ui/Aurora";
import type { AnalysisSummary } from "@/lib/services/analysis";

const W = 480;
const H = 180;
const PAD = 12;

// "Watch your scores grow": a small line chart of the last 12 scores, oldest → newest.
// Plain SVG drawn on the server (no chart library). The numbers are also in the text
// next to it, so screen readers get them without reading the drawing.
export function ScoreTrend({ items }: { items: AnalysisSummary[] }) {
  const recent = items.slice(0, 12).reverse();
  const scores = recent.map((item) => item.score);
  const first = scores[0] ?? 0;
  const latest = scores.at(-1) ?? 0;
  const change = latest - first;
  // Zoom the vertical scale to the scores (10 points of air each side), so growth is visible.
  const low = Math.max(0, Math.min(...scores) - 10);
  const high = Math.min(100, Math.max(...scores) + 10);
  const toY = (score: number) =>
    PAD + (1 - (score - low) / Math.max(high - low, 1)) * (H - PAD * 2);
  const step = (W - PAD * 2) / Math.max(scores.length - 1, 1);
  const points = scores.map((score, i) => [PAD + i * step, toY(score)]);
  const line = points.map(([x, y]) => `${x},${y}`).join(" ");
  const area = `${PAD},${H} ${line} ${PAD + (scores.length - 1) * step},${H}`;

  return (
    <figure className="relative isolate flex animate-fade-in flex-col gap-5 overflow-hidden rounded-[32px] bg-night p-6 text-surface shadow-raised motion-reduce:animate-none sm:p-8">
      <Aurora tone="dark" />
      <figcaption className="flex flex-wrap items-end justify-between gap-4">
        <span className="flex flex-col gap-1">
          <span className="text-sm text-surface/90">Your scores over time</span>
          <span className="text-5xl font-extrabold tracking-tight tabular-nums">
            {latest}
            <span className="text-lg font-semibold text-surface/90">/100 latest</span>
          </span>
        </span>
        <span className="rounded-full border border-lime/40 px-3 py-1 text-sm font-semibold text-lime">
          {change === 0
            ? `Steady over your last ${scores.length}`
            : `${change > 0 ? "▲" : "▼"} ${Math.abs(change)} points over your last ${scores.length}`}
        </span>
      </figcaption>
      <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="h-44 w-full overflow-visible">
        <defs>
          <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#A3E635" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#A3E635" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="trend-line" x1="0" x2="1">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#A3E635" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={0}
            x2={W}
            y1={PAD + f * (H - PAD * 2)}
            y2={PAD + f * (H - PAD * 2)}
            stroke="white"
            strokeOpacity="0.08"
          />
        ))}
        <polygon points={area} fill="url(#trend-fill)" />
        <polyline
          points={line}
          fill="none"
          stroke="url(#trend-line)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={i === points.length - 1 ? 6 : 3.5}
            fill={i === points.length - 1 ? "#A3E635" : "#111311"}
            stroke="#A3E635"
            strokeWidth="2"
          />
        ))}
      </svg>
      <p className="text-xs text-surface/90">Last {scores.length} analyses, oldest on the left.</p>
    </figure>
  );
}
