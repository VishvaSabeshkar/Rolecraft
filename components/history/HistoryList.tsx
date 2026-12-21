"use client";

import Link from "next/link";
import { useState } from "react";
import type { AnalysisSummary } from "@/lib/services/analysis";

type Row = AnalysisSummary & { date: string };

// All saved analyses as open rows on the page (no card around them), with a search box.
// Each row is one link and gets a soft white wash on hover.
// Dates arrive already formatted on the server (Sri Lanka time).
export function HistoryList({ items }: { items: Row[] }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = needle
    ? items.filter((item) => (item.jobTitle ?? "untitled analysis").toLowerCase().includes(needle))
    : items;

  return (
    <section aria-labelledby="all-analyses" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line/80 pb-4">
        <h2 id="all-analyses" className="text-2xl font-semibold tracking-tight">
          All analyses <span className="text-ink-muted tabular-nums">{items.length}</span>
        </h2>
        <label className="relative w-full sm:w-72">
          <span className="sr-only">Search by job title</span>
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by job title"
            className="h-11 w-full rounded-full border border-line bg-surface/80 pr-4 pl-10 text-sm focus:border-emerald focus:bg-surface focus:ring-4 focus:ring-emerald/20 focus:outline-none"
          />
        </label>
      </div>

      <p role="status" className="sr-only">
        {needle ? `${shown.length} of ${items.length} analyses shown` : ""}
      </p>

      {shown.length === 0 ? (
        <p className="py-10 text-center text-ink-muted">No analyses match &ldquo;{query}&rdquo;.</p>
      ) : (
        <ul className="divide-y divide-line/80">
          {shown.map((item) => (
            <li key={item.id}>
              <Link
                href={`/history/${item.id}`}
                className="group -mx-3 flex items-center gap-4 rounded-[20px] px-3 py-4 transition-colors duration-200 hover:bg-surface/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald sm:gap-6"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-night text-lg font-extrabold text-surface tabular-nums">
                  <span className="sr-only">Score </span>
                  {item.score}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate text-lg font-semibold">
                    {item.jobTitle ?? "Untitled analysis"}
                  </span>
                  <time dateTime={item.createdAt} className="text-sm text-ink-muted">
                    {item.date}
                  </time>
                </span>
                <span aria-hidden className="hidden h-1.5 w-40 rounded-full bg-line md:block">
                  <span
                    className="block h-full rounded-full bg-brand-gradient"
                    style={{ width: `${item.score}%` }}
                  />
                </span>
                <span
                  aria-hidden
                  className="text-xl text-ink-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-ink"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
