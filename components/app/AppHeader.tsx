import Image from "next/image";
import Link from "next/link";
import logo from "@/brand/rolecraft-logo-horizontal.svg";
import icon from "@/brand/rolecraft-icon.svg";
import { Avatar } from "@/components/ui/Avatar";
import { buttonClass } from "@/components/ui/Button";
import { avatarFor } from "@/lib/avatar";
import { AppNav } from "./AppNav";
import { AvatarLink } from "./AvatarLink";

// One floating, frosted bar that stays at the top while you scroll:
// logo left, menu in the middle, your avatar right (opens /account).
// Logged out? A "Log in" button shows instead (the page itself then sends you to /login).
type HeaderUser = { id: string; name: string; avatar: string | null } | null;

export function AppHeader({ user }: { user: HeaderUser }) {
  return (
    <header className="sticky top-3 z-20">
      <div className="flex items-center justify-between gap-2 rounded-full border border-surface/70 bg-surface/75 p-1.5 shadow-card backdrop-blur-xl">
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald sm:px-4"
        >
          <Image src={logo} alt="RoleCraft home" className="hidden h-7 w-auto sm:block" priority />
          <Image src={icon} alt="RoleCraft home" className="h-8 w-auto sm:hidden" priority />
        </Link>
        <AppNav />
        {user ? (
          <AvatarLink name={user.name}>
            <Avatar emoji={avatarFor(user)} />
          </AvatarLink>
        ) : (
          <Link href="/login" className={buttonClass("primary")}>
            Log in
          </Link>
        )}
      </div>
    </header>
  );
}
