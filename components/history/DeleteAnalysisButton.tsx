"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { toast } from "@/lib/toast";

// A round trash-icon button that opens a confirm dialog; only "Delete" inside it sends the request.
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
      // The toaster lives in the private layout, which stays mounted, so the toast survives
      // the move to /history.
      if (response.ok || response.status === 404) {
        toast("Analysis deleted.");
        router.replace("/history");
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
      {/* Icon only, so the name comes from aria-label; title shows it on mouse hover. */}
      <button
        type="button"
        aria-label="Delete analysis"
        title="Delete analysis"
        onClick={open}
        className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-muted shadow-card transition-[transform,color,border-color] duration-200 ease-out hover:border-danger/40 hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.97] motion-reduce:transition-none"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
        </svg>
      </button>

      <ConfirmDialog
        ref={dialog}
        title="Delete this analysis?"
        description={
          <>
            &ldquo;{title}&rdquo; will be removed for good, with its share link if it has one. This
            can&apos;t be undone.
          </>
        }
        confirmLabel="Delete"
        pendingLabel="Deleting…"
        pending={pending}
        error={error}
        onConfirm={handleDelete}
      />
    </>
  );
}
