"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AVATAR_EMOJIS } from "@/lib/avatar";
import { SettingsRow } from "./SettingsRow";

type ProfileFormProps = { name: string; avatar: string };
type ApiError = { code: string; message: string; fields?: Record<string, string> };

// Profile → "Avatar" and "Display name" rows, saved together with one button.
// The emoji picker is a radio group: arrow keys move between emojis, like any radio set.
// After saving, router.refresh() re-reads the server parts (nav bar, sidebar) with the new values.
export function ProfileForm({ name, avatar }: ProfileFormProps) {
  const router = useRouter();
  const [chosen, setChosen] = useState(avatar);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<ApiError | null>(null);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setStatus("");
    setError(null);
    try {
      const response = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.get("name"), avatar: chosen }),
      });
      if (response.ok) {
        setStatus("Saved.");
        router.refresh();
      } else if (response.status === 401) {
        router.replace("/login");
        return;
      } else {
        const body = (await response.json()) as { error: ApiError };
        setError(body.error);
      }
    } catch {
      setError({ code: "CONNECTION", message: "We couldn't reach RoleCraft. Try again." });
    }
    setPending(false);
  }

  return (
    <form method="post" noValidate onSubmit={save}>
      <SettingsRow
        title="Avatar"
        description="Pick the emoji shown in the menu bar. It's never shown on shared links."
      >
        <fieldset disabled={pending} className="flex flex-col gap-3">
          <legend className="sr-only">Choose your avatar</legend>
          <div className="grid grid-cols-8 gap-2 sm:max-w-md">
            {AVATAR_EMOJIS.map((emoji) => (
              <label key={emoji} className="group relative cursor-pointer">
                <input
                  type="radio"
                  name="avatar"
                  value={emoji}
                  checked={chosen === emoji}
                  onChange={() => setChosen(emoji)}
                  className="peer sr-only"
                />
                <span className="grid aspect-square place-items-center rounded-full border border-line bg-surface text-2xl transition-[transform,border-color,box-shadow] duration-200 group-hover:-translate-y-0.5 peer-checked:border-emerald peer-checked:bg-tint peer-checked:ring-4 peer-checked:ring-emerald/25 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-emerald motion-reduce:transition-none">
                  {emoji}
                </span>
              </label>
            ))}
          </div>
          {error?.fields?.avatar && <p className="text-xs text-danger">{error.fields.avatar}</p>}
        </fieldset>
      </SettingsRow>

      <SettingsRow
        title="Display name"
        description="Used in your greeting and in the sidebar. Never shown on shared links."
      >
        <fieldset disabled={pending} className="flex flex-col gap-4">
          <legend className="sr-only">Your name</legend>
          <Input
            label="Name"
            name="name"
            defaultValue={name}
            icon="user"
            maxLength={80}
            autoComplete="name"
            error={error?.fields?.name}
          />
        </fieldset>
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" variant="primary" disabled={pending}>
            <span className="mr-2 inline-flex" aria-hidden>
              <Avatar emoji={chosen} size="xs" />
            </span>
            {pending ? "Saving…" : "Save profile"}
          </Button>
          <p role="status" className="text-sm font-semibold text-success">
            {status}
          </p>
        </div>
        {error && !error.fields && (
          <p role="alert" className="text-sm text-danger">
            {error.message}
          </p>
        )}
      </SettingsRow>
    </form>
  );
}
