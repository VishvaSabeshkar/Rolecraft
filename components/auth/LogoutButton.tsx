"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleClick() {
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (response.ok) {
        // refresh() clears private pages the browser still remembers.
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
    <div className="flex flex-col items-start gap-2">
      <Button variant="secondary" onClick={handleClick} disabled={pending}>
        {pending ? "Logging out…" : "Log out"}
      </Button>
      {failed && (
        <p role="alert" className="text-sm text-danger">
          We couldn&apos;t log you out. Please try again.
        </p>
      )}
    </div>
  );
}
