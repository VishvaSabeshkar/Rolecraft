"use client";

import Link from "next/link";
import { Button, buttonClass } from "@/components/ui/Button";
import { Message, MessageFrame } from "@/components/ui/Message";

type ErrorPageProps = { error: unknown; retry: () => void };

// Shown when a page crashes, e.g. the database can't be reached. Never shows the error's own
// message: only a short code that matches the line in the server logs (security.md §12).
export default function ErrorPage({ error, retry }: ErrorPageProps) {
  const code = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    // role="alert": screen readers announce it, because the page changes without a click.
    <div role="alert">
      <MessageFrame>
        <Message
          title="Something went wrong on our side."
          actions={
            <>
              <Button variant="accent" onClick={() => retry()}>
                Try again
              </Button>
              <Link href="/" className={buttonClass("secondary")}>
                Go to the home page
              </Link>
            </>
          }
        >
          <p>It&apos;s not you. Try again, and if it still fails, come back in a few minutes.</p>
          {code && <p className="text-sm">Error code: {code}</p>}
        </Message>
      </MessageFrame>
    </div>
  );
}
