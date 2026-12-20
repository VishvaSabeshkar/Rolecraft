"use client";

import { useRouter } from "next/navigation";
import { useState, type ComponentProps, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type Field = ComponentProps<typeof Input> & { name: string };

type AuthFormProps = {
  endpoint: "/api/auth/signup" | "/api/auth/login";
  fields: Field[];
  submitLabel: string;
  pendingLabel: string;
};

type ApiError = { message: string; fields?: Record<string, string> };

const CONNECTION_ERROR: ApiError = {
  message: "We couldn't reach RoleCraft. Check your connection and try again.",
};

export function AuthForm({ endpoint, fields, submitLabel, pendingLabel }: AuthFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const showGeneralError = error && !Object.keys(error.fields ?? {}).length;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    setError(null);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (response.ok) {
        // refresh() clears pages the browser remembered from before login.
        router.replace("/dashboard");
        router.refresh();
        return;
      }
      const body = (await response.json()) as { error: ApiError };
      setError(body.error);
    } catch {
      setError(CONNECTION_ERROR);
    }
    setPending(false);
  }

  return (
    // method="post": if JavaScript hasn't loaded yet, the browser submits the form itself,
    // and its default (GET) would put the password in the address bar.
    // noValidate: show our own messages under each box, not the browser's short-lived pop-ups.
    <form method="post" noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      {fields.map((field) => (
        <Input key={field.name} {...field} error={error?.fields?.[field.name]} />
      ))}
      {showGeneralError && (
        <p role="alert" className="text-sm text-danger">
          {error.message}
        </p>
      )}
      <Button
        type="submit"
        variant="accent"
        disabled={pending}
        className="group mt-2 h-12 w-full text-base"
      >
        {pending ? pendingLabel : submitLabel}
        {!pending && (
          <span
            aria-hidden
            className="ml-2 transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none"
          >
            →
          </span>
        )}
      </Button>
    </form>
  );
}
