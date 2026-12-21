"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { newPasswordSchema } from "@/lib/validation/auth";

type Fields = Partial<Record<"currentPassword" | "newPassword" | "confirmPassword", string>>;
type ApiError = { code: string; message: string; fields?: Fields };

// Security → Change password. Simple mistakes (too short, boxes don't match) are caught here
// without a request; the server still checks everything again.
// After success the form starts fresh (new key), so no password stays in the boxes.
export function ChangePasswordForm() {
  const router = useRouter();
  const [formKey, setFormKey] = useState(0);
  const [pending, setPending] = useState(false);
  const [fields, setFields] = useState<Fields>({});
  const [message, setMessage] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const currentPassword = String(form.get("currentPassword") ?? "");
    const newPassword = String(form.get("newPassword") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");
    setStatus("");
    setMessage(null);

    const local: Fields = {};
    if (!currentPassword) local.currentPassword = "Enter your current password.";
    const check = newPasswordSchema.safeParse(newPassword);
    if (!check.success) local.newPassword = check.error.issues[0]?.message;
    else if (newPassword !== confirmPassword) local.confirmPassword = "The passwords don't match.";
    setFields(local);
    if (Object.keys(local).length) return;

    setPending(true);
    try {
      const response = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (response.ok) {
        setFormKey((key) => key + 1);
        setStatus("Password changed. Every other device has been logged out.");
      } else if (response.status === 401) {
        router.replace("/login");
        return;
      } else {
        const body = (await response.json()) as { error: ApiError };
        setFields(body.error.fields ?? {});
        // 429 (too many tries) and anything unexpected have no field: show the message.
        if (!body.error.fields) setMessage(body.error.message);
      }
    } catch {
      setMessage("We couldn't reach RoleCraft. Check your connection and try again.");
    }
    setPending(false);
  }

  return (
    <form key={formKey} method="post" noValidate onSubmit={submit} className="flex flex-col gap-4">
      <fieldset disabled={pending} className="flex flex-col gap-4">
        <legend className="sr-only">Change password</legend>
        <Input
          label="Current password"
          name="currentPassword"
          type="password"
          icon="lock"
          autoComplete="current-password"
          error={fields.currentPassword}
        />
        <Input
          label="New password"
          name="newPassword"
          type="password"
          icon="lock"
          autoComplete="new-password"
          strength
          hint="At least 10 characters."
          error={fields.newPassword}
        />
        <Input
          label="Confirm new password"
          name="confirmPassword"
          type="password"
          icon="lock"
          autoComplete="new-password"
          error={fields.confirmPassword}
        />
      </fieldset>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "Updating…" : "Update password"}
        </Button>
        <p role="status" className="text-sm font-semibold text-success">
          {status}
        </p>
      </div>
      {message && (
        <p role="alert" className="text-sm text-danger">
          {message}
        </p>
      )}
    </form>
  );
}
