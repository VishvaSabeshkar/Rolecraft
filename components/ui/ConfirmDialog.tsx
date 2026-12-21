"use client";

import { useId, type ReactNode, type RefObject } from "react";
import { Button } from "./Button";

type ConfirmDialogProps = {
  ref: RefObject<HTMLDialogElement | null>;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  pendingLabel: string;
  pending: boolean;
  error: string | null;
  onConfirm: () => void;
};

// "Are you sure?" step for actions that can't be undone (delete, stop sharing).
// The parent opens it with ref.current.showModal(). The native <dialog> gives us, for free:
// focus moves inside, Tab stays inside, Esc closes, the page behind can't be clicked,
// and screen readers announce it as a dialog. Cancel gets focus first (the safe choice).
export function ConfirmDialog({
  ref,
  title,
  description,
  confirmLabel,
  pendingLabel,
  pending,
  error,
  onConfirm,
}: ConfirmDialogProps) {
  const id = useId();

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      // Esc does nothing while the action is running.
      onCancel={(event) => pending && event.preventDefault()}
      className="m-auto w-[calc(100%-2rem)] max-w-md animate-rise rounded-[32px] bg-soft p-6 text-ink shadow-modal backdrop:bg-night/40 backdrop:backdrop-blur-sm motion-reduce:animate-none sm:p-8"
    >
      <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <p id={`${id}-description`} className="mt-2 text-ink-muted">
        {description}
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
          onClick={() => ref.current?.close()}
        >
          Cancel
        </Button>
        <Button variant="danger" disabled={pending} onClick={onConfirm}>
          {pending ? pendingLabel : confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
