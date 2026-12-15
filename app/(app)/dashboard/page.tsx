import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { getCurrentUser } from "@/lib/services/auth";

export const metadata: Metadata = {
  title: "Dashboard | RoleCraft",
  robots: { index: false },
};

// Temporary content: the CV analyzer replaces it in Chapter 3.
export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="mx-auto flex max-w-content flex-col gap-6 px-4 py-16 sm:px-6">
      <h1 className="text-4xl leading-10 font-bold">Hi, {user.name}</h1>
      <p className="text-ink-muted">You&apos;re logged in as {user.email}.</p>
      <LogoutButton />
    </main>
  );
}
