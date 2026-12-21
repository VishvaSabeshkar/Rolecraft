"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

// Log out, styled for the dark sidebar. Same request as the old header button.
export function SidebarLogout() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function logOut() {
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (response.ok) {
        router.replace("/");
        router.refresh();
        return;
      }
      setFailed(true);
    } catch {
      setFailed(true);
    }
    setPending(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={logOut}
        disabled={pending}
        className="flex h-11 w-full items-center gap-3 rounded-full border border-surface/20 px-4 text-sm font-semibold text-surface transition-colors hover:border-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:opacity-60 lg:pl-5"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-[18px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />
        </svg>
        {pending ? "Logging out…" : "Log out"}
      </button>
      {failed && (
        <p role="alert" className="rounded-full bg-surface px-3 py-1 text-xs text-danger">
          We couldn&apos;t log you out. Try again.
        </p>
      )}
    </div>
  );
}
