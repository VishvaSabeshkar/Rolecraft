"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Aurora } from "@/components/ui/Aurora";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

type ShareControlsProps = { id: string; initialUrl: string | null };

const OFFLINE = "We couldn't reach RoleCraft. Check your connection and try again.";

// The dark "Share this result" window in the /history/[id] header:
// create a link, copy it, or stop sharing.
// The page passes the current link (read through the share service); after that this
// component keeps it in state, so no page reload is needed.
export function ShareControls({ id, initialUrl }: ShareControlsProps) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const linkInput = useRef<HTMLInputElement>(null);
  const copyButton = useRef<HTMLButtonElement>(null);
  const createButton = useRef<HTMLButtonElement>(null);
  const changed = useRef(false);

  const [url, setUrl] = useState(initialUrl);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [revokeError, setRevokeError] = useState<string | null>(null);

  // After create/stop, the button that was clicked disappears. Move focus to the new main
  // button so keyboard and screen-reader users don't get dropped at the top of the page.
  useEffect(() => {
    if (!changed.current) return;
    changed.current = false;
    (url ? copyButton : createButton).current?.focus();
  }, [url]);

  // Clear first, then set: a screen reader only announces a status that changes,
  // so "Link copied." twice in a row would otherwise be read only once.
  function announce(message: string) {
    setStatus("");
    setTimeout(() => setStatus(message), 50);
  }

  // Shared handling for answers that aren't a success.
  function fail(response: Response, message: string): string | null {
    if (response.status === 401) {
      router.replace("/login");
      return null;
    }
    if (response.status === 404) return "This analysis no longer exists.";
    return message;
  }

  async function createLink() {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/analyses/${id}/share`, { method: "POST" });
      if (response.ok) {
        const data: { url: string } = await response.json();
        changed.current = true;
        setUrl(data.url);
        announce("Share link created.");
      } else {
        setError(fail(response, "We couldn't create a share link. Please try again."));
      }
    } catch {
      setError(OFFLINE);
    }
    setPending(false);
  }

  async function copyLink() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      announce("Link copied.");
    } catch {
      // No clipboard access (old browser or blocked): select the text so one key press copies it.
      linkInput.current?.select();
      announce("Press Ctrl+C (⌘C on Mac) to copy the selected link.");
    }
  }

  function openRevoke() {
    setRevokeError(null);
    dialog.current?.showModal();
  }

  async function revokeLink() {
    setPending(true);
    setRevokeError(null);
    try {
      const response = await fetch(`/api/analyses/${id}/share`, { method: "DELETE" });
      if (response.ok) {
        dialog.current?.close();
        changed.current = true;
        setUrl(null);
        announce("Sharing stopped. The old link no longer works.");
      } else {
        setRevokeError(fail(response, "We couldn't stop sharing. Please try again."));
      }
    } catch {
      setRevokeError(OFFLINE);
    }
    setPending(false);
  }

  return (
    <section
      aria-labelledby="share-heading"
      className="relative isolate flex flex-col justify-center gap-5 overflow-hidden rounded-[24px] bg-night p-6 text-surface sm:p-7"
    >
      <Aurora tone="dark" />

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="share-heading" className="flex items-center gap-3 text-lg font-semibold">
            <span
              aria-hidden
              className="grid size-9 place-items-center rounded-full bg-lime text-night"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
              </svg>
            </span>
            Share this result
          </h2>
          {url ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-lime/40 px-3 py-1 text-sm font-semibold text-lime">
              <span
                aria-hidden
                className="size-2 rounded-full bg-lime shadow-[0_0_10px_rgb(163_230_53/0.8)]"
              />
              Link active
            </span>
          ) : (
            <span className="rounded-full border border-surface/20 px-3 py-1 text-sm font-semibold text-surface/90">
              Private
            </span>
          )}
        </div>
        <p className="text-sm text-pretty text-surface/90">
          Anyone with the link can see the score, skills and tips. Never your name or email.
        </p>
      </div>

      {url ? (
        <div className="flex flex-col gap-3">
          <label htmlFor="share-link" className="sr-only">
            Share link
          </label>
          <input
            ref={linkInput}
            id="share-link"
            readOnly
            value={url}
            onFocus={(event) => event.currentTarget.select()}
            className="h-11 w-full min-w-0 rounded-full border border-surface/15 bg-surface/10 px-4 text-sm text-surface/90 focus:border-lime focus:ring-4 focus:ring-lime/20 focus:outline-none"
          />
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button ref={copyButton} variant="accent" className="sm:flex-1" onClick={copyLink}>
              Copy link
            </Button>
            <Button variant="ghost" onClick={openRevoke}>
              Stop sharing
            </Button>
          </div>
        </div>
      ) : (
        <Button ref={createButton} variant="accent" disabled={pending} onClick={createLink}>
          {pending ? "Creating…" : "Create share link"}
        </Button>
      )}

      {/* Always in the page (live regions must exist before their text changes). */}
      <p role="status" className="-mt-2 min-h-5 text-sm font-semibold text-lime">
        {status}
      </p>
      {error && (
        <p
          role="alert"
          className="-mt-4 w-fit rounded-full bg-surface px-3 py-1 text-sm text-danger"
        >
          {error}
        </p>
      )}

      <ConfirmDialog
        ref={dialog}
        title="Stop sharing?"
        description="The current link stops working for everyone who has it. If you share again later, you'll get a new link."
        confirmLabel="Stop sharing"
        pendingLabel="Stopping…"
        pending={pending}
        error={revokeError}
        onConfirm={revokeLink}
      />
    </section>
  );
}
