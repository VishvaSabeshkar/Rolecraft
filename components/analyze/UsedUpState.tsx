import { SeePlansButton } from "@/components/pricing/SeePlansButton";

// Replaces the form once today's analyses are used up (PRD §5.5).
// justHitLimit: the API just answered LIMIT_REACHED, so the pricing modal opens by itself once.
export function UsedUpState({ justHitLimit = false }: { justHitLimit?: boolean }) {
  return (
    <section className="flex flex-col items-center gap-3 rounded-[32px] bg-soft px-6 py-16 text-center shadow-raised">
      <h2 className="text-3xl leading-tight font-semibold tracking-tight">
        That&apos;s all for today.
      </h2>
      <p className="max-w-md text-balance text-ink-muted">
        You&apos;ve used today&apos;s 2 free analyses. They reset at 00:00 Sri Lanka time.
      </p>
      <div className="mt-4">
        <SeePlansButton openOnMount={justHitLimit} />
      </div>
    </section>
  );
}
