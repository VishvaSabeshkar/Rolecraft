"use client";

import { useEffect, useState } from "react";

const SIZES = {
  lg: { box: 176, stroke: 14, number: "text-6xl" },
  sm: { box: 88, stroke: 8, number: "text-2xl" },
} as const;

type ScoreRingProps = { score: number; size?: keyof typeof SIZES; tone?: "light" | "dark" };

// The ring fills and the number counts up from 0 when it appears. People who prefer
// reduced motion see the final score straight away.
export function ScoreRing({ score, size = "lg", tone = "light" }: ScoreRingProps) {
  const { box, stroke, number } = SIZES[size];
  const radius = (box - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const target = Math.min(Math.max(score, 0), 100);
  const shown = useCountUp(target);
  const gradientId = `score-ring-${size}-${tone}`;

  return (
    <div
      role="img"
      aria-label={`Match score: ${target} out of 100`}
      className="relative grid shrink-0 place-items-center"
      style={{ width: box, height: box }}
    >
      <svg viewBox={`0 0 ${box} ${box}`} className="absolute inset-0 -rotate-90" aria-hidden>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--color-emerald)" />
            <stop offset="100%" stopColor="var(--color-lime)" />
          </linearGradient>
        </defs>
        <circle
          cx={box / 2}
          cy={box / 2}
          r={radius}
          fill="none"
          stroke={tone === "dark" ? "rgb(255 255 255 / 0.12)" : "var(--color-line)"}
          strokeWidth={stroke}
        />
        {shown > 0 && (
          <circle
            cx={box / 2}
            cy={box / 2}
            r={radius}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${(shown / 100) * circumference} ${circumference}`}
          />
        )}
      </svg>
      <div className="flex flex-col items-center" aria-hidden>
        <span
          className={`${number} leading-none font-extrabold tracking-tight tabular-nums ${tone === "dark" ? "text-surface" : "text-ink"}`}
        >
          {shown}
        </span>
        {size === "lg" && (
          <span
            className={`mt-1 text-sm ${tone === "dark" ? "text-surface/90" : "text-ink-muted"}`}
          >
            out of 100
          </span>
        )}
      </div>
    </div>
  );
}

const DURATION_MS = 1100;

function useCountUp(target: number): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    // Reduced motion: the first frame already shows the final score.
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : DURATION_MS;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = duration ? Math.min((now - start) / duration, 1) : 1;
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3)))); // fast start, soft landing
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}
