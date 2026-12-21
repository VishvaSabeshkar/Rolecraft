"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { toast } from "@/lib/toast";

// Security → Other devices. One click ends every other session; this one stays.
export function LogOutOthersButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function logOutOthers() {
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch("/api/account/sessions", { method: "DELETE" });
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      if (response.ok) toast("Every other device is logged out.");
      else setFailed(true);
    } catch {
      setFailed(true);
    }
    setPending(false);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="secondary" disabled={pending} onClick={logOutOthers}>
          {pending ? "Logging out…" : "Log out other devices"}
        </Button>
        <p className="text-sm text-ink-muted">This device stays logged in.</p>
      </div>
      {failed && (
        <p role="alert" className="text-sm text-danger">
          That didn&apos;t work. Please try again.
        </p>
      )}
    </div>
  );
}
