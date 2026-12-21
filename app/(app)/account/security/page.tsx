import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ChangePasswordForm } from "@/components/account/ChangePasswordForm";
import { LogOutOthersButton } from "@/components/account/LogOutOthersButton";
import { SettingsRow } from "@/components/account/SettingsRow";
import { getCurrentUser } from "@/lib/services/auth";

export const metadata: Metadata = { title: "Security | RoleCraft" };

export default async function SecurityPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="flex flex-col gap-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Security</h1>
        <p className="text-ink-muted">
          Keep your account safe. There&apos;s no password recovery in this demo, so keep your
          password somewhere safe.
        </p>
      </header>
      <div>
        <SettingsRow
          title="Change password"
          description="You'll stay logged in here. Every other device is logged out."
        >
          <ChangePasswordForm />
        </SettingsRow>
        <SettingsRow
          title="Other devices"
          description="Lost a laptop or used a shared computer? End every other session at once."
        >
          <LogOutOthersButton />
        </SettingsRow>
      </div>
    </main>
  );
}
