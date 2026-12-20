import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AnalyzeForm } from "@/components/analyze/AnalyzeForm";
import { getCurrentUser } from "@/lib/services/auth";
import { getUsage } from "@/lib/services/usage";

// noindex comes from app/(app)/layout.tsx.
export const metadata: Metadata = {
  title: "Dashboard | RoleCraft",
};

export default async function DashboardPage() {
  // proxy.ts only checks the cookie; this is the real check (token_version included).
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const usage = await getUsage(user.id);

  return (
    <main>
      <AnalyzeForm name={user.name} initialUsage={usage} />
    </main>
  );
}
