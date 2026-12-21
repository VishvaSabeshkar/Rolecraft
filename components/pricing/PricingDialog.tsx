"use client";

import { useId, type RefObject } from "react";
import { Aurora } from "@/components/ui/Aurora";
import { Button } from "@/components/ui/Button";
import { Highlight } from "@/components/ui/PageHero";
import { toast } from "@/lib/toast";

type Plan = {
  name: string;
  price: string;
  period: string;
  blurb: string;
  features: string[];
  featured?: boolean;
  current?: boolean;
};

// Demo plans: nothing here can be bought (PRD §5.5).
const PLANS: Plan[] = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    blurb: "For a quick check before you apply.",
    features: ["2 analyses a day", "History kept for 12 months", "Private share links"],
    current: true,
  },
  {
    name: "Pro",
    price: "$6",
    period: "per month",
    blurb: "For an active job search.",
    features: ["25 analyses a day", "Everything in Free", "First in line when it's busy"],
    featured: true,
  },
  {
    name: "Team",
    price: "$15",
    period: "per month",
    blurb: "For career coaches and study groups.",
    features: ["Up to 5 people", "100 analyses a day, shared", "Everything in Pro"],
  },
];

function choose() {
  toast("Payments coming soon. RoleCraft is a demo.", { tone: "info" });
}

// The pricing modal (PRD §5.5). A native <dialog> like ConfirmDialog: focus moves inside,
// Tab stays inside, Esc closes. Opened with ref.current.showModal() by SeePlansButton.
// Paid buttons only show a toast; nothing is sent anywhere.
export function PricingDialog({ ref }: { ref: RefObject<HTMLDialogElement | null> }) {
  const id = useId();
  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      // Click on the dimmed backdrop (the dialog element itself, outside the panel) closes it.
      onClick={(event) => event.target === event.currentTarget && close()}
      className="m-auto max-h-[calc(100dvh-2rem)] text-left w-[calc(100%-2rem)] max-w-5xl animate-rise overflow-y-auto rounded-[32px] bg-soft text-ink shadow-modal backdrop:bg-night/40 backdrop:backdrop-blur-sm motion-reduce:animate-none"
    >
      <div className="flex flex-col gap-8 p-6 sm:p-10">
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col items-start gap-4">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-medium text-ink-muted shadow-card">
              <span aria-hidden className="size-2 rounded-full bg-brand-gradient" />
              Plans
            </p>
            <h2
              id={`${id}-title`}
              className="text-3xl leading-[1.1] font-semibold tracking-[-0.03em] text-balance sm:text-4xl"
            >
              More analyses when you <Highlight>need them.</Highlight>
            </h2>
            <p id={`${id}-description`} className="max-w-xl text-pretty text-ink-muted">
              You&apos;re on Free: 2 analyses a day. Pick a plan that fits your search.
            </p>
            <p className="inline-flex items-center gap-2 rounded-full bg-tint px-3.5 py-1.5 text-sm text-ink-muted">
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-full bg-lime shadow-[0_0_10px_rgb(163_230_53/0.8)]"
              />
              <span>
                <strong className="font-semibold text-ink">Demo project</strong>: payments are not
                enabled.
              </span>
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            title="Close"
            onClick={close}
            className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-muted shadow-card transition-[transform,color,border-color] duration-200 ease-out hover:border-emerald hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.97] motion-reduce:transition-none"
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <ul className="grid gap-4 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <li
              key={plan.name}
              className={`relative isolate flex flex-col gap-6 overflow-hidden rounded-[24px] p-6 ${plan.featured ? "bg-night text-surface shadow-raised" : "border border-line bg-surface"}`}
            >
              {plan.featured && <Aurora tone="dark" />}
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                {plan.current && (
                  <span className="rounded-full border-[1.5px] border-emerald px-3 py-0.5 text-xs font-semibold text-success">
                    Your plan
                  </span>
                )}
                {plan.featured && (
                  <span className="rounded-full bg-lime px-3 py-0.5 text-xs font-semibold text-night">
                    Recommended
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1">
                <p className="flex items-baseline gap-2">
                  <span className="text-4xl font-semibold tracking-tight">{plan.price}</span>
                  <span className={plan.featured ? "text-surface/80" : "text-ink-muted"}>
                    {plan.period}
                  </span>
                </p>
                <p className={`text-sm ${plan.featured ? "text-surface/80" : "text-ink-muted"}`}>
                  {plan.blurb}
                </p>
              </div>
              <ul className="flex flex-1 flex-col gap-3 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className={`grid size-5 shrink-0 place-items-center rounded-full ${plan.featured ? "bg-lime text-night" : "bg-tint text-success"}`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="size-3"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m5 12 5 5 9-10" />
                      </svg>
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
              {plan.current ? (
                <Button variant="secondary" disabled>
                  Current plan
                </Button>
              ) : (
                <Button variant={plan.featured ? "accent" : "primary"} onClick={choose}>
                  Get {plan.name}
                </Button>
              )}
            </li>
          ))}
        </ul>

        <footer className="flex flex-col gap-4 border-t border-line/80 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-muted">
            Your free analyses reset at 00:00 Sri Lanka time.
          </p>
          <Button variant="secondary" onClick={close} className="shrink-0">
            Maybe later
          </Button>
        </footer>
      </div>
    </dialog>
  );
}
