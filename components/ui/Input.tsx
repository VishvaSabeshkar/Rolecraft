import { useId, type ComponentProps } from "react";

type InputProps = ComponentProps<"input"> & { label: string; hint?: string; error?: string };

export function Input({ label, hint, error, className = "", ...props }: InputProps) {
  const id = useId();
  const message = error ?? hint;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? `${id}-message` : undefined}
        className={`h-11 w-full rounded-input border bg-surface px-3 text-base focus:ring-2 focus:ring-link focus:outline-none ${error ? "border-danger" : "border-line"} ${className}`}
        {...props}
      />
      {message && (
        <p id={`${id}-message`} className={`text-sm ${error ? "text-danger" : "text-ink-muted"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
