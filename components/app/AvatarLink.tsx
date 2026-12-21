"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// The avatar is a real link to /account (one Tab stop, works without JavaScript).
// A dark ring shows when you're inside the account area.
export function AvatarLink({ name, children }: { name: string; children: ReactNode }) {
  const inAccount = usePathname().startsWith("/account");
  return (
    <Link
      href="/account"
      aria-label={`Your account (${name})`}
      aria-current={inAccount ? "page" : undefined}
      title="Your account"
      className={`rounded-full ring-offset-2 ring-offset-surface transition-shadow duration-200 hover:ring-2 hover:ring-emerald focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald ${inAccount ? "ring-2 ring-night" : ""}`}
    >
      {children}
    </Link>
  );
}
