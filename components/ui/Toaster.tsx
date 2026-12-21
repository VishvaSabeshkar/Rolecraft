"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  dismissToast,
  getServerToasts,
  getToasts,
  subscribeToasts,
  type ToastItem,
} from "@/lib/toast";

const SHOW_MS = 4000;

// Is the browser tab visible? (Timers pause while you're on another tab.)
function subscribeVisibility(listener: () => void) {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
}
const isTabHidden = () => document.hidden;
const serverTabHidden = () => false;

// Where toasts appear: bottom centre, above everything, including open dialogs.
// It's a popover="manual": the browser puts popovers in the "top layer", the same layer
// as a modal <dialog>. A popover shown after the dialog sits on top of it and isn't blocked
// by it, so "Payments coming soon" can show (and be read out) while the pricing modal is open.
// The list is one role="status" live region: each new toast is read out politely,
// without moving focus. aria-atomic=false: only the new toast is read, not the whole list.
export function Toaster() {
  const toasts = useSyncExternalStore(subscribeToasts, getToasts, getServerToasts);
  const tabHidden = useSyncExternalStore(subscribeVisibility, isTabHidden, serverTabHidden);
  const [hovered, setHovered] = useState(false);
  const region = useRef<HTMLElement>(null);
  const count = useRef(0);

  // Open the (invisible, empty) popover once, so the live region exists before any message.
  useEffect(() => {
    region.current?.showPopover();
  }, []);

  // A dialog opened after the toaster covers it. When a new toast arrives while a modal
  // dialog is open, open the popover again so it moves to the very top.
  useLayoutEffect(() => {
    const added = toasts.length > count.current;
    count.current = toasts.length;
    const el = region.current;
    if (!added || !el || !document.querySelector("dialog:modal")) return;
    el.hidePopover();
    el.showPopover();
  }, [toasts]);

  return (
    <section
      ref={region}
      popover="manual"
      aria-label="Notifications"
      // Reset the browser's popover box: no border, background or centring.
      className="pointer-events-none inset-x-0 top-auto bottom-4 m-0 mx-auto w-full max-w-md overflow-visible border-0 bg-transparent p-0 px-4 sm:bottom-6"
    >
      <div role="status" aria-atomic="false" className="flex flex-col items-center gap-2">
        {toasts.map((item) => (
          <Toast key={item.id} item={item} paused={hovered || tabHidden} onHover={setHovered} />
        ))}
      </div>
    </section>
  );
}

type ToastProps = { item: ToastItem; paused: boolean; onHover: (hovered: boolean) => void };

// One toast: a dark pill with a lime icon. It closes itself after 4 seconds; the timer pauses
// while the pointer is over the toasts or the tab is hidden. A click closes it early.
function Toast({ item, paused, onHover }: ToastProps) {
  const remaining = useRef(SHOW_MS);

  useEffect(() => {
    if (paused || item.closing) return;
    const started = Date.now();
    const timer = setTimeout(() => dismissToast(item.id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - started;
    };
  }, [paused, item.closing, item.id]);

  return (
    <div
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      onClick={() => dismissToast(item.id)}
      // Enter: slides up from below + fades in (CSS @starting-style, a transition, so a quick
      // second toast never restarts the first). Exit: fades down, faster. Reduced motion: instant.
      className={`pointer-events-auto flex w-fit max-w-full cursor-default items-center gap-3 rounded-[22px] bg-night py-2 pr-5 pl-2 text-sm font-semibold text-surface shadow-raised transition-[translate,opacity] duration-400 ease-[ease] starting:translate-y-full starting:opacity-0 motion-reduce:transition-none ${item.closing ? "translate-y-2 opacity-0 duration-200" : ""}`}
    >
      <span
        aria-hidden
        className="grid size-7 shrink-0 place-items-center rounded-full bg-lime text-night"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {item.tone === "success" ? <path d="m5 12 5 5 9-10" /> : <path d="M12 8h.01M12 12v4" />}
        </svg>
      </span>
      {item.message}
    </div>
  );
}
