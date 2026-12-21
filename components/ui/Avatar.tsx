const SIZES = {
  xs: "size-6 text-sm",
  sm: "size-9 text-lg",
  md: "size-11 text-2xl",
  lg: "size-20 text-5xl",
} as const;

// Round emoji avatar on a soft lime-tint circle with a thin emerald ring.
// Decorative (aria-hidden): the link or text next to it says whose account it is.
export function Avatar({ emoji, size = "md" }: { emoji: string; size?: keyof typeof SIZES }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full bg-tint leading-none ring-2 ring-emerald/40 ${SIZES[size]}`}
    >
      {emoji}
    </span>
  );
}
