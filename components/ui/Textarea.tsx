import { useId, type ComponentProps } from "react";

type TextareaProps = ComponentProps<"textarea"> & {
  label: string;
  hint?: string;
  error?: string;
  length: number;
  max: number;
};

// Like Input, plus a live character counter. No maxLength on purpose: the browser would
// silently cut a pasted CV. We show the count in red instead and the server says no.
export function Textarea({
  label,
  hint,
  error,
  length,
  max,
  className = "",
  ...props
}: TextareaProps) {
  const id = useId();
  const message = error ?? hint;
  const tooLong = length > max;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="pl-4 text-xs font-medium text-ink-muted">
          {label}
        </label>
        <span
          id={`${id}-count`}
          className={`pr-4 text-xs tabular-nums ${tooLong ? "font-semibold text-danger" : "text-ink-muted"}`}
        >
          {length.toLocaleString("en-US")} / {max.toLocaleString("en-US")}
        </span>
      </div>
      <textarea
        id={id}
        aria-invalid={error || tooLong ? true : undefined}
        aria-describedby={`${id}-count${message ? ` ${id}-message` : ""}`}
        className={`min-h-64 w-full resize-y rounded-[24px] border bg-well p-5 text-base leading-6 transition-[border-color,box-shadow] duration-150 focus:border-emerald focus:bg-surface focus:ring-4 focus:ring-emerald/20 focus:outline-none ${error || tooLong ? "border-danger" : "border-line"} ${className}`}
        {...props}
      />
      {message && (
        <p
          id={`${id}-message`}
          className={`pl-4 text-xs ${error ? "text-danger" : "text-ink-muted"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
