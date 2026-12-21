"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { PricingDialog } from "./PricingDialog";

// "See plans" on the used-up state. openOnMount: true right after the API said LIMIT_REACHED,
// so the pricing modal opens once by itself (PRD §5.5). On a later visit it waits for a click.
export function SeePlansButton({ openOnMount = false }: { openOnMount?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // A closing dialog hands focus back to whatever had it before. After LIMIT_REACHED that was
  // the Analyze button, which is gone now, so focus this button first: after Esc or
  // "Maybe later", keyboard users land on "See plans" instead of the top of the page.
  useEffect(() => {
    if (!openOnMount) return;
    button.current?.focus();
    dialog.current?.showModal();
  }, [openOnMount]);

  return (
    <>
      <Button
        ref={button}
        variant="accent"
        className="group h-12 px-8 text-base"
        onClick={() => dialog.current?.showModal()}
      >
        See plans
        <span
          aria-hidden
          className="ml-2 transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none"
        >
          →
        </span>
      </Button>
      <PricingDialog ref={dialog} />
    </>
  );
}
