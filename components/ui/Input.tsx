"use client";

import { useId, useState, type ComponentProps, type KeyboardEvent } from "react";

const ICONS = {
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  lock: "M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3",
} as const;

type InputProps = ComponentProps<"input"> & {
  label: string;
  hint?: string;
  error?: string;
  icon?: keyof typeof ICONS;
  /** Show a strength meter under a new-password box. */
  strength?: boolean;
};

export function Input({
  label,
  hint,
  error,
  icon,
  strength = false,
  type = "text",
  className = "",
  onChange,
  ...props
}: InputProps) {
  const id = useId();
  const isPassword = type === "password";
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [value, setValue] = useState("");
  const message = error ?? hint;

  function checkCapsLock(event: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(event.getModifierState("CapsLock"));
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="pl-4 text-xs font-medium text-ink-muted">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-ink-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={ICONS[icon]} />
          </svg>
        )}
        <input
          id={id}
          type={isPassword && visible ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? `${id}-message` : undefined}
          onKeyDown={isPassword ? checkCapsLock : undefined}
          onKeyUp={isPassword ? checkCapsLock : undefined}
          onChange={(event) => {
            setValue(event.target.value);
            onChange?.(event);
          }}
          className={`h-12 w-full rounded-full border bg-well text-base transition-[border-color,box-shadow] duration-150 focus:border-emerald focus:bg-surface focus:ring-4 focus:ring-emerald/20 focus:outline-none ${icon ? "pl-11" : "pl-5"} ${isPassword ? "pr-12" : "pr-5"} ${error ? "border-danger" : "border-line"} ${className}`}
          {...props}
        />
        {/* Lets people check what they typed (recommended by web.dev's sign-in form guide). */}
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-full text-ink-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-emerald"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden
              className="size-[18px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {visible && <path d="M4 4l16 16" />}
            </svg>
          </button>
        )}
      </div>
      {isPassword && capsLock && (
        <p className="flex items-center gap-1.5 text-sm font-medium text-warning" role="status">
          <span aria-hidden>⇪</span> Caps Lock is on
        </p>
      )}
      {strength && <StrengthMeter password={value} />}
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

const LEVELS = ["Too short", "Okay", "Good", "Strong", "Very strong"] as const;

// A rough guide only: the server just requires 10+ characters (security.md §3).
function StrengthMeter({ password }: { password: string }) {
  let level = 0;
  if (password.length >= 10) {
    level = 1;
    if (password.length >= 14) level++;
    if (/[a-z]/.test(password) && /[A-Z0-9]/.test(password)) level++;
    if (/[^A-Za-z0-9]/.test(password) || password.length >= 20) level++;
  }
  if (!password) return null;

  return (
    <div className="flex items-center gap-3" aria-live="polite">
      <div className="flex flex-1 gap-1.5" aria-hidden>
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${level >= step ? "bg-brand-gradient" : "bg-line"}`}
          />
        ))}
      </div>
      <span className="w-24 text-right text-xs font-semibold text-ink-muted">{LEVELS[level]}</span>
    </div>
  );
}
