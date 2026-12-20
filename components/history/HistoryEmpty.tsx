import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";

// Shown when the user has no saved analyses yet (PRD §5.6).
export function HistoryEmpty() {
  return (
    <section className="flex flex-col items-center gap-4 rounded-[32px] bg-soft px-6 py-16 text-center shadow-raised">
      <h2 className="text-3xl leading-tight font-semibold tracking-tight">No analyses yet</h2>
      <p className="max-w-md text-balance text-ink-muted">
        Every analysis you run is saved here, so you can come back to it later.
      </p>
      <Link href="/dashboard" className={buttonClass("accent", "group mt-2 h-12 px-8 text-base")}>
        Analyze a CV
        <span
          aria-hidden
          className="ml-2 transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none"
        >
          →
        </span>
      </Link>
    </section>
  );
}
