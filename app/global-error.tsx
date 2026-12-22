"use client";

import { Button } from "@/components/ui/Button";
import "./globals.css";

// The last safety net: shown only if the root layout itself crashes. It replaces the layout,
// so it needs its own <html> and <body>. Kept very simple, with the computer's own font,
// so there is almost nothing left that could break.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif" }}>
        <title>Something went wrong | RoleCraft</title>
        <main
          role="alert"
          className="flex min-h-dvh flex-col items-center justify-center gap-5 px-4 text-center"
        >
          <p className="font-semibold">RoleCraft</p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance">
            Something went wrong on our side.
          </h1>
          <p className="max-w-md text-pretty text-ink-muted">
            Try again, and if it still fails, come back in a few minutes.
          </p>
          <Button variant="accent" onClick={() => retry()}>
            Try again
          </Button>
        </main>
      </body>
    </html>
  );
}
