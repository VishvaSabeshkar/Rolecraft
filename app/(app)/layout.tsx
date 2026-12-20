import type { Metadata } from "next";
import { AppNav } from "@/components/app/AppNav";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Aurora } from "@/components/ui/Aurora";
import { LogoPill } from "@/components/ui/LogoPill";

// Every private page inherits this: kept out of search results (PRD §6).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Shared frame for the logged-in pages (dashboard, history, account). It stays mounted
// while you move between them, so only the page part changes.
// No session check here: layouts don't re-run on every navigation, so each page checks itself.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative isolate mx-auto flex max-w-content flex-col gap-4 px-4 py-6 sm:px-6 sm:py-8">
      <Aurora className="fixed inset-0" />
      {/* design-system §3: LogoPill left, actions (menu, Log out) right.
          Phones: logo + Log out on the first row, the menu under them on the right. */}
      <header className="grid grid-cols-[1fr_auto] items-center gap-3 sm:grid-cols-[1fr_auto_auto]">
        <LogoPill />
        <div className="col-span-2 row-start-2 justify-self-end sm:col-span-1 sm:col-start-2 sm:row-start-1">
          <AppNav />
        </div>
        <LogoutButton />
      </header>
      {children}
    </div>
  );
}
