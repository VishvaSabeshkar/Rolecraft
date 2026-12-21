import type { Metadata } from "next";
import { AppHeader } from "@/components/app/AppHeader";
import { Aurora } from "@/components/ui/Aurora";
import { Toaster } from "@/components/ui/Toaster";
import { getCurrentUser } from "@/lib/services/auth";

// Every private page inherits this: kept out of search results (PRD §6).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Shared frame for the logged-in pages. It stays mounted while you move between them.
// The user is read only to draw the avatar, or a Log in button when logged out
// (getCurrentUser is cached, so the page's own check costs nothing extra).
// No redirect here: layouts don't re-run on every navigation, so each page checks itself.
export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();
  return (
    <div className="relative isolate mx-auto flex max-w-content flex-col gap-8 px-4 py-4 sm:px-6 sm:py-6">
      <Aurora className="fixed inset-0" />
      <AppHeader user={user} />
      {children}
      <Toaster />
    </div>
  );
}
