import photo from "@/assets/dashboard-hero.webp";
import { Highlight, PageHero } from "@/components/ui/PageHero";
import type { Usage } from "@/lib/services/usage";

// Top of the dashboard: greeting, headline, photo, and today's usage in a small dark strip.
export function DashboardHero({ name, usage }: { name: string; usage: Usage }) {
  const left = Math.max(usage.limit - usage.used, 0);
  // Names are saved as typed; the greeting just starts with a capital ("sabe" → "Sabe").
  const greetingName = name.charAt(0).toUpperCase() + name.slice(1);

  return (
    <PageHero
      priority
      photo={photo}
      eyebrow={<>Hi {greetingName} 👋</>}
      title={
        <>
          Your next role starts with the <Highlight>right CV.</Highlight>
        </>
      }
      description="Match your CV to any job. See where you shine, what's missing, and how to make it stronger."
      meta={
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[20px] bg-night px-5 py-3 text-surface">
            <span className="text-sm text-surface/90">Analyses today</span>
            <span className="flex gap-1.5" aria-hidden>
              {Array.from({ length: usage.limit }, (_, index) => (
                <span
                  key={index}
                  className={`h-2 w-8 rounded-full ${index < left ? "bg-brand-gradient shadow-[0_0_12px_rgb(163_230_53/0.6)]" : "bg-surface/15"}`}
                />
              ))}
            </span>
            <span className="font-semibold">
              {left} of {usage.limit} left
            </span>
          </div>
          <p className="pl-1 text-xs text-ink-muted">Resets at 00:00 Sri Lanka time</p>
        </div>
      }
    />
  );
}
