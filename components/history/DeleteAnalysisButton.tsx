"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";

// "Delete" opens a confirm dialog. The native <dialog> with showModal() gives us, for free:
// focus moves inside, Tab stays inside, Esc closes, the page behind can't be clicked,
// and screen readers announce it as a dialog. Cancel gets focus first (the safe choice).
export function DeleteAnalysisButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function open() {
    setError(null);
    dialog.current?.showModal();
  }

  async function handleDelete() {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/analyses/${id}`, { method: "DELETE" });
      // 404 = already gone (e.g. deleted in another tab): the result the user wanted.
      if (response.ok || response.status === 404) {
        router.replace("/history?deleted=1");
        router.refresh();
        return;
      }
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      setError("We couldn't delete this analysis. Please try again.");
    } catch {
      setError("We couldn't reach RoleCraft. Check your connection and try again.");
    }
    setPending(false);
  }

  return (
    <>
      <Button variant="secondary" onClick={open}>
        Delete
      </Button>

      <dialog
        ref={dialog}
        aria-labelledby="delete-title"
        aria-describedby="delete-description"
        // Esc does nothing while the delete is running.
        onCancel={(event) => pending && event.preventDefault()}
        className="m-auto w-[calc(100%-2rem)] max-w-md animate-rise rounded-[32px] bg-soft p-6 text-ink shadow-modal backdrop:bg-night/40 backdrop:backdrop-blur-sm motion-reduce:animate-none sm:p-8"
      >
        <h2 id="delete-title" className="text-2xl font-semibold tracking-tight">
          Delete this analysis?
        </h2>
        <p id="delete-description" className="mt-2 text-ink-muted">
          &ldquo;{title}&rdquo; will be removed for good, with its share link if it has one. This
          can&apos;t be undone.
        </p>

        {error && (
          <p role="alert" className="mt-4 text-sm text-danger">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            autoFocus
            disabled={pending}
            onClick={() => dialog.current?.close()}
          >
            Cancel
          </Button>
          <Button variant="danger" disabled={pending} onClick={handleDelete}>
            {pending ? "Deleting…" : "Delete"}
          </Button>
        </div>
      </dialog>
    </>
  );
}
