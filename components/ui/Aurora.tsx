type AuroraProps = { tone?: "light" | "dark"; className?: string };

// Soft blurred emerald and lime light, plus fine grain. Pure CSS: nothing to download.
// "light" sits behind a page; "dark" glows inside a charcoal panel.
export function Aurora({ tone = "light", className = "absolute inset-0" }: AuroraProps) {
  return (
    <div aria-hidden className={`pointer-events-none -z-10 overflow-hidden ${className}`}>
      <div
        className={`absolute -top-1/4 -left-1/5 size-[38rem] rounded-full bg-emerald blur-[120px] ${tone === "light" ? "opacity-30" : "opacity-[0.06]"}`}
      />
      <div
        className={`absolute -top-1/5 -right-1/6 size-[30rem] rounded-full bg-lime blur-[120px] ${tone === "light" ? "opacity-50" : "opacity-[0.22]"}`}
      />
      <div
        className={`absolute -bottom-1/3 left-1/3 size-[34rem] rounded-full bg-lime blur-[140px] ${tone === "light" ? "opacity-25" : "opacity-[0.05]"}`}
      />
      <div className="absolute inset-0 bg-grain opacity-[0.12] mix-blend-overlay" />
    </div>
  );
}
