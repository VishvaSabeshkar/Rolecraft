import type { ReactNode } from "react";

// One settings section: title + explanation on the left, the controls on the right.
// Sections are separated by thin lines, not boxes.
export function SettingsRow({
  title,
  description,
  children,
  tone = "default",
}: {
  title: string;
  description: ReactNode;
  children: ReactNode;
  tone?: "default" | "danger";
}) {
  return (
    <section className="grid gap-5 border-t border-line/80 py-8 first:border-t-0 first:pt-0 md:grid-cols-[minmax(0,15rem)_1fr] md:gap-10">
      <div className="flex flex-col gap-1.5">
        <h2 className={`text-lg font-semibold ${tone === "danger" ? "text-danger" : ""}`}>
          {title}
        </h2>
        <p className="text-sm text-pretty text-ink-muted">{description}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </section>
  );
}
