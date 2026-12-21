import { redirect } from "next/navigation";
import { AccountNav } from "@/components/account/AccountNav";
import { SidebarLogout } from "@/components/account/SidebarLogout";
import { Aurora } from "@/components/ui/Aurora";
import { Avatar } from "@/components/ui/Avatar";
import { avatarFor } from "@/lib/avatar";
import { getCurrentUser } from "@/lib/services/auth";

// The account area: one "app window" (dark sidebar + white panel), the same height on every
// tab (min-h) so it never jumps when a page is short. Each page still checks
// the session itself; the user here only fills the sidebar card.
export default async function AccountLayout({ children }: LayoutProps<"/account">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[32px] bg-surface shadow-raised lg:min-h-[54rem] lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="relative isolate flex flex-col gap-6 bg-night p-4 text-surface lg:py-8 lg:pr-0 lg:pl-4">
        <Aurora tone="dark" />
        <div className="flex items-center gap-3 px-1 lg:pr-4">
          <Avatar emoji={avatarFor(user)} />
          <div className="min-w-0">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-sm text-surface/90">{user.email}</p>
          </div>
        </div>
        <AccountNav />
        <div className="hidden lg:mt-auto lg:block lg:pr-4">
          <SidebarLogout />
        </div>
      </aside>
      <div className="min-w-0 p-6 sm:p-10">{children}</div>
      <div className="border-t border-line/80 p-6 lg:hidden">
        <SidebarLogoutLight />
      </div>
    </div>
  );
}

// Phones: the log out button sits at the bottom of the white panel instead.
function SidebarLogoutLight() {
  return (
    <div className="rounded-full bg-night p-1">
      <SidebarLogout />
    </div>
  );
}
