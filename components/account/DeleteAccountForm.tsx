"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Input";

type ApiError = { code: string; message: string; fields?: { password?: string } };

// Your data → Delete account. Two steps: type your password, then confirm in a dialog.
// The server checks the password again (reauth limit) and deletes everything in one go.
export function DeleteAccountForm() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [message, setMessage] = useState<string | null>(null);

  function openConfirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    if (!password) {
      setFieldError("Enter your password.");
      return;
    }
    setFieldError(undefined);
    dialog.current?.showModal();
  }

  async function deleteForever() {
    setPending(true);
    try {
      const response = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (response.ok || response.status === 401) {
        // Gone (or already logged out): the cookie is cleared, back to the home page.
        router.replace("/");
        router.refresh();
        return;
      }
      const body = (await response.json()) as { error: ApiError };
      dialog.current?.close();
      setFieldError(body.error.fields?.password);
      if (!body.error.fields) setMessage(body.error.message);
    } catch {
      dialog.current?.close();
      setMessage("We couldn't reach RoleCraft. Check your connection and try again.");
    }
    setPending(false);
  }

  return (
    <form method="post" noValidate onSubmit={openConfirm} className="flex flex-col gap-4">
      <Input
        label="Enter your password to confirm"
        name="password"
        type="password"
        icon="lock"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={fieldError}
      />
      <Button type="submit" variant="danger" className="w-fit">
        Delete my account
      </Button>
      {message && (
        <p role="alert" className="text-sm text-danger">
          {message}
        </p>
      )}

      <ConfirmDialog
        ref={dialog}
        title="Delete your account?"
        description="Your account, every saved analysis and every share link will be deleted for good. Shared links stop working at once. This can't be undone."
        confirmLabel="Delete everything"
        pendingLabel="Deleting…"
        pending={pending}
        error={null}
        onConfirm={deleteForever}
      />
    </form>
  );
}
