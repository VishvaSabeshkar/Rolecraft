import { Aurora } from "@/components/ui/Aurora";
import type { Usage } from "@/lib/services/usage";

// Top of the dashboard, in the same style as the login card: a soft card with the
// greeting, and an inset dark "window" holding today's usage meter.
export function DashboardHero({ name, usage }: { name: string; usage: Usage }) {
  const left = Math.max(usage.limit - usage.used, 0);

  return (
    <section className="grid gap-3 rounded-[32px] bg-soft p-3 shadow-raised md:grid-cols-[1fr_auto]">
      <div className="flex flex-col justify-center gap-2 p-5 sm:p-7">
        <p className="text-sm font-medium text-ink-muted">Hi {name} 👋</p>
        <h1 className="text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
          Analyze your CV
        </h1>
        <p className="max-w-lg text-ink-muted">
          Paste your CV and a job description to get a match score, the skills you have and miss,
          and 3 tips to tailor your CV.
        </p>
      </div>

      <div className="relative isolate flex min-w-72 flex-col justify-end gap-3 overflow-hidden rounded-[24px] bg-night p-6 text-surface">
        <Aurora tone="dark" />
        <p className="text-sm text-surface/90">Analyses today</p>
        <p className="text-3xl font-semibold tracking-tight">
          {left} of {usage.limit} left
        </p>
        <div className="flex gap-2" aria-hidden>
          {Array.from({ length: usage.limit }, (_, index) => (
            <span
              key={index}
              className={`h-2 flex-1 rounded-full ${index < left ? "bg-brand-gradient shadow-[0_0_12px_rgb(163_230_53/0.6)]" : "bg-surface/15"}`}
            />
          ))}
        </div>
        <p className="text-xs text-surface/90">Resets at 00:00 Sri Lanka time</p>
      </div>
    </section>
  );
}
