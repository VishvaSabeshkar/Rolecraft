import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "bg-night text-surface hover:shadow-glow",
  accent: "bg-lime text-night hover:shadow-glow",
  secondary: "border border-line bg-surface text-ink shadow-card hover:border-emerald",
  danger: "bg-danger text-surface hover:bg-danger/90",
  ghost: "border border-surface/25 text-surface hover:border-lime",
} as const;

type Variant = keyof typeof VARIANTS;

// The button look as plain classes, so a <Link> can look exactly like a button.
export function buttonClass(variant: Variant = "primary", className = ""): string {
  return `inline-flex h-11 items-center justify-center rounded-full px-6 text-sm font-semibold transition-[transform,box-shadow,border-color,background-color] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:active:scale-100 motion-reduce:transition-none ${VARIANTS[variant]} ${className}`;
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant };

export function Button({ variant, type = "button", className, ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}
