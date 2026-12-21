// Small hand-made illustrations for the How it works page: plain HTML/SVG shapes in our
// colours (no stock art). All decorative, so they're hidden from screen readers.

export function CvIllustration() {
  return (
    <div aria-hidden className="relative mx-auto h-72 w-full max-w-sm">
      <div className="absolute top-6 left-10 h-64 w-48 -rotate-6 rounded-[20px] bg-tint shadow-card" />
      <div className="absolute top-2 left-20 flex h-64 w-52 rotate-2 flex-col gap-3 rounded-[20px] bg-surface p-5 shadow-raised">
        <div className="flex items-center gap-3">
          <span className="size-10 rounded-full bg-brand-gradient" />
          <span className="flex flex-col gap-1.5">
            <span className="h-2.5 w-24 rounded-full bg-night" />
            <span className="h-2 w-16 rounded-full bg-line" />
          </span>
        </div>
        {[100, 85, 92, 70].map((w, i) => (
          <span key={i} className="h-2 rounded-full bg-line" style={{ width: `${w}%` }} />
        ))}
        <span className="mt-1 h-2.5 w-20 rounded-full bg-lime" />
        {[95, 60, 80].map((w, i) => (
          <span key={i} className="h-2 rounded-full bg-line" style={{ width: `${w}%` }} />
        ))}
      </div>
      <span className="absolute right-4 bottom-6 rotate-3 rounded-full bg-night px-4 py-2 text-sm font-bold text-lime shadow-raised">
        CV.docx
      </span>
      <span className="absolute top-0 left-4 grid size-12 place-items-center rounded-full bg-lime text-night shadow-card">
        <svg
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
        </svg>
      </span>
    </div>
  );
}

export function JobIllustration() {
  const words = ["Python", "SQL", "Airflow", "Teamwork", "dbt"];
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-sm">
      <div className="flex flex-col gap-3 rounded-[24px] bg-surface p-6 shadow-raised">
        <span className="text-xs font-bold tracking-widest text-ink-muted uppercase">
          Job advert
        </span>
        <span className="h-3 w-40 rounded-full bg-night" />
        {[100, 90, 96, 75, 88].map((w, i) => (
          <span key={i} className="h-2 rounded-full bg-line" style={{ width: `${w}%` }} />
        ))}
      </div>
      <div className="-mt-6 ml-8 flex flex-wrap gap-2 sm:ml-16">
        {words.map((word, i) => (
          <span
            key={word}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold shadow-card ${i % 2 ? "bg-night text-surface" : "bg-lime text-night"}`}
            style={{ rotate: `${(i - 2) * 3}deg` }}
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ScoreIllustration({ score = 76 }: { score?: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg aria-hidden viewBox="0 0 128 128" className="size-40">
      <defs>
        <linearGradient id="guide-ring" x1="0" x2="1">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#A3E635" />
        </linearGradient>
      </defs>
      <circle
        cx="64"
        cy="64"
        r={r}
        fill="none"
        stroke="white"
        strokeOpacity="0.12"
        strokeWidth="10"
      />
      <circle
        cx="64"
        cy="64"
        r={r}
        fill="none"
        stroke="url(#guide-ring)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${(score / 100) * c} ${c}`}
        transform="rotate(-90 64 64)"
      />
      <text x="64" y="72" textAnchor="middle" className="fill-surface text-[30px] font-extrabold">
        {score}
      </text>
    </svg>
  );
}
