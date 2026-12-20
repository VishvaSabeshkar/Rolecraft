import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "bg-night text-surface hover:shadow-glow",
  accent: "bg-lime text-night hover:shadow-glow",
  secondary: "border border-line bg-surface text-ink shadow-card hover:border-emerald",
} as const;

type ButtonProps = ComponentProps<"button"> & { variant?: keyof typeof VARIANTS };

export function Button({
  variant = "primary",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex h-11 items-center justify-center rounded-full px-6 text-sm font-semibold transition-[transform,box-shadow,border-color] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:active:scale-100 motion-reduce:transition-none ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
