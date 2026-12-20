// Shown while Gemini works (usually 2–5 seconds): the bento shape with a light sweeping
// across it. The sweep stops for people who prefer reduced motion.
export function AnalysisSkeleton() {
  const block = "animate-shimmer rounded-full bg-shimmer motion-reduce:animate-none";
  return (
    <section role="status" className="grid gap-3 lg:grid-cols-3">
      <p className="sr-only">Analyzing your CV…</p>
      <div
        aria-hidden
        className="flex flex-col items-center justify-center gap-5 rounded-[28px] bg-soft p-8 shadow-raised lg:row-span-2"
      >
        <div className={`size-44 ${block}`} />
        <div className={`h-5 w-2/3 ${block}`} />
        <p className="text-sm font-semibold text-ink-muted">Analyzing your CV…</p>
      </div>
      {[0, 1].map((tile) => (
        <div
          key={tile}
          aria-hidden
          className="flex flex-col gap-4 rounded-[28px] bg-soft p-6 shadow-raised lg:col-span-2"
        >
          <div className={`h-5 w-40 ${block}`} />
          <div className="flex flex-wrap gap-2">
            {[80, 112, 64, 96].map((width) => (
              <div key={width} className={`h-8 ${block}`} style={{ width }} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
