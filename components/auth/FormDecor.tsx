import type { ReactNode } from "react";

// Light, centered title and one helpful line.
export function FormHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <h1 className="text-3xl leading-tight font-semibold tracking-tight">{title}</h1>
      <p className="text-sm text-ink-muted">{subtitle}</p>
    </div>
  );
}

// Small, true security facts (like Stripe's sign-in): they build trust without a badge wall.
export function TrustNote({ children }: { children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center text-xs text-ink-muted">
      <p className="flex items-center gap-1.5">
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="size-4 shrink-0 text-success"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6l-7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
        Passwords are hashed with bcrypt. Your CV is never stored.
      </p>
      {children && <p>{children}</p>}
    </div>
  );
}
