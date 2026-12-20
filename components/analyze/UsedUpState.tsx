// Replaces the form once today's analyses are used up (PRD §5.5).
export function UsedUpState() {
  return (
    <section className="flex flex-col items-center gap-3 rounded-[32px] bg-soft px-6 py-16 text-center shadow-raised">
      <h2 className="text-3xl leading-tight font-semibold tracking-tight">
        That&apos;s all for today.
      </h2>
      <p className="max-w-md text-balance text-ink-muted">
        You&apos;ve used today&apos;s 2 free analyses. They reset at 00:00 Sri Lanka time.
      </p>
    </section>
  );
}
