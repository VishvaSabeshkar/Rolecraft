const STEPS = [
  {
    title: "Paste your CV",
    text: "Plain text is enough. We never save it.",
    icon: "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5",
  },
  {
    title: "Add the job advert",
    text: "Copy the full description, requirements included.",
    icon: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  },
  {
    title: "Get your match",
    text: "A score, matched and missing skills, and 3 tips.",
    icon: "M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z",
  },
] as const;

// Three quiet steps on the page itself (no cards): icon, title, one line.
export function HowItWorks() {
  return (
    <ol className="grid gap-6 border-y border-line/80 py-6 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line/80">
      {STEPS.map((step, index) => (
        <li key={step.title} className="flex items-start gap-4 sm:px-6 sm:first:pl-0">
          <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-surface text-night shadow-card">
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={step.icon} />
            </svg>
            <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-lime text-[11px] font-bold">
              {index + 1}
            </span>
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="font-semibold">{step.title}</span>
            <span className="text-sm text-ink-muted">{step.text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
