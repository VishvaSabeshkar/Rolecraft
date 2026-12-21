import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SettingsRow } from "@/components/account/SettingsRow";
import { Avatar } from "@/components/ui/Avatar";
import { Input } from "@/components/ui/Input";
import { avatarFor } from "@/lib/avatar";
import { getAccountOverview } from "@/lib/services/account";
import { ProfileForm } from "@/components/account/ProfileForm";
import { getCurrentUser } from "@/lib/services/auth";

export const metadata: Metadata = { title: "Profile | RoleCraft" };

// "December 2026", in Sri Lanka time.
const monthYear = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Colombo",
});

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const overview = await getAccountOverview(user.id);

  const stats = [
    ["Analyses saved", String(overview.analyses)],
    ["Best match", overview.bestScore === null ? "–" : `${overview.bestScore}/100`],
    ["Active share links", String(overview.activeLinks)],
  ] as const;

  return (
    <main className="flex flex-col gap-10">
      <header className="flex flex-wrap items-center gap-5">
        <Avatar emoji={avatarFor(user)} size="lg" />
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold tracking-tight">{user.name}</h1>
          <p className="text-ink-muted">
            {user.email}
            {overview.memberSince && (
              <> · Member since {monthYear.format(new Date(overview.memberSince))}</>
            )}
          </p>
        </div>
      </header>

      {/* Three numbers in an open strip: thin lines, no boxes. */}
      <dl className="grid grid-cols-3 divide-x divide-line/80 border-y border-line/80 py-5">
        {stats.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1 px-3 first:pl-0 sm:px-4">
            <dt className="text-xs text-ink-muted sm:text-sm">{label}</dt>
            <dd className="text-xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div>
        <ProfileForm name={user.name} avatar={avatarFor(user)} />
        <SettingsRow
          title="Email"
          description="You log in with this. Email changes aren't available in this demo (no email service)."
        >
          <Input label="Email" name="email" defaultValue={user.email} icon="mail" readOnly />
        </SettingsRow>
      </div>
    </main>
  );
}
