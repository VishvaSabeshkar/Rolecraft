type SkillChipProps = { skill: string; matched: boolean; index?: number };

// Matched: white with an emerald border and a check. Missing: tinted and quiet.
// Chips rise in one after another (off with reduced motion).
export function SkillChip({ skill, matched, index = 0 }: SkillChipProps) {
  return (
    <li
      style={{ animationDelay: `${index * 40}ms` }}
      className={`inline-flex animate-rise items-center gap-1.5 rounded-full px-3 py-1.5 text-sm motion-reduce:animate-none ${
        matched
          ? "border-[1.5px] border-emerald bg-surface font-semibold text-success shadow-[0_2px_8px_-2px_rgb(16_185_129/0.35)]"
          : "border border-dashed border-ink-muted/40 bg-well text-ink-muted"
      }`}
    >
      <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" aria-hidden>
        <path
          d={matched ? "M3 8.5l3 3 7-7" : "M4 8h8"}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {skill}
    </li>
  );
}
