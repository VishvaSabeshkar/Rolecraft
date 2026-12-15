import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import logo from "@/brand/rolecraft-logo-horizontal.svg";
import { TiltCard } from "@/components/ui/TiltCard";

type AuthCardProps = { title: string; children: ReactNode; footer: ReactNode };

export function AuthCard({ title, children, footer }: AuthCardProps) {
  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-12 sm:px-6">
      <AuthBackground />
      <div className="flex w-full max-w-md flex-col gap-6">
        <Link
          href="/"
          className="self-center rounded-input focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link"
        >
          <Image src={logo} alt="RoleCraft home" className="h-14 w-auto" priority />
        </Link>
        <TiltCard className="flex flex-col gap-6 p-6">
          <h1 className="text-[22px] leading-7 font-bold">{title}</h1>
          {children}
          <p className="border-t border-line pt-6 text-center text-sm text-ink-muted">{footer}</p>
        </TiltCard>
      </div>
    </main>
  );
}

// Drawn with CSS only, so there is no image to download.
function AuthBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      {/* Soft brand-coloured light in two corners */}
      <div className="absolute inset-0 bg-[radial-gradient(45rem_32rem_at_0%_0%,var(--color-aqua),transparent_70%),radial-gradient(45rem_32rem_at_100%_100%,var(--color-mint),transparent_70%)] opacity-55" />
      {/* Dotted paper, fading out behind the card so the text stays easy to read */}
      <div className="absolute inset-0 bg-[radial-gradient(var(--color-ink-muted)_1px,transparent_1px)] mask-[radial-gradient(ellipse_at_center,transparent_25%,black_85%)] bg-size-[22px_22px] opacity-35" />
    </div>
  );
}
