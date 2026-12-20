import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AnalyzeForm } from "@/components/analyze/AnalyzeForm";
import { Aurora } from "@/components/ui/Aurora";
import { LogoPill } from "@/components/ui/LogoPill";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { getCurrentUser } from "@/lib/services/auth";
import { getUsage } from "@/lib/services/usage";

export const metadata: Metadata = {
  title: "Dashboard | RoleCraft",
  robots: { index: false },
};

export default async function DashboardPage() {
  // proxy.ts only checks the cookie; this is the real check (token_version included).
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const usage = await getUsage(user.id);

  return (
    <main className="relative isolate mx-auto flex max-w-content flex-col gap-4 px-4 py-6 sm:px-6 sm:py-8">
      <Aurora className="fixed inset-0" />
      <header className="flex items-center justify-between gap-4">
        <LogoPill />
        <LogoutButton />
      </header>

      <AnalyzeForm name={user.name} initialUsage={usage} />
    </main>
  );
}
