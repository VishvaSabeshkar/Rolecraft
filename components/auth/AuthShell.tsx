"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import loginPhoto from "@/assets/auth-login.webp";
import signupPhoto from "@/assets/auth-signup.webp";
import { Aurora } from "@/components/ui/Aurora";
import { LogoPill } from "@/components/ui/LogoPill";

type Mode = "login" | "signup";

const COPY: Record<Mode, { caption: string; question: string; action: string; href: string }> = {
  login: {
    caption: "Good to see you again.",
    question: "New to RoleCraft ?",
    action: "Create an account",
    href: "/signup",
  },
  signup: {
    caption: "See your fit before you apply.",
    question: "Already have an account ?",
    action: "Log in",
    href: "/login",
  },
};

// Smooth, slow-ending slide; switched off for people who prefer reduced motion.
// To change the speed, change duration-1500 (milliseconds), e.g. duration-800 or duration-1200.
const SLIDE = "md:transition-transform md:duration-1500 md:ease-out motion-reduce:transition-none";

// One soft card. Desktop: the form and the picture window swap sides when you switch
// between /login and /signup. Phones: the form alone.
export function AuthShell({ children }: { children: ReactNode }) {
  const mode: Mode = usePathname() === "/signup" ? "signup" : "login";
  const isSignup = mode === "signup";
  const copy = COPY[mode];

  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center px-4 py-10 sm:px-6">
      <Aurora />
      <div className="relative w-full max-w-md overflow-hidden rounded-[32px] bg-soft shadow-raised md:h-[680px] md:max-w-5xl">
        {/* The form half: right on /login, left on /signup. */}
        <div
          className={`flex h-full flex-col gap-6 p-6 sm:p-8 md:absolute md:inset-y-0 md:left-0 md:w-1/2 ${SLIDE} ${isSignup ? "md:translate-x-0" : "md:translate-x-full"}`}
        >
          <Link
            href="/"
            replace
            className="-mb-4 inline-flex h-11 w-fit md:absolute md:top-8 md:left-8 md:mb-0 items-center gap-2 rounded-full text-sm font-medium text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
          >
            <span aria-hidden>←</span>
            Back to home
          </Link>

          {/* Logo and form sit together in the middle, with one comfortable gap between them. */}
          <div className="flex flex-1 flex-col items-center justify-center gap-7">
            <LogoPill />
            {/* A new key restarts the fade-in each time the page changes. */}
            <div
              key={mode}
              className="flex w-full max-w-sm animate-fade-in flex-col gap-6 motion-reduce:animate-none"
            >
              {children}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-muted">
            <p>
              {copy.question}{" "}
              <Link
                href={copy.href}
                replace
                className="font-semibold text-ink underline underline-offset-4 hover:text-link"
              >
                {copy.action}
              </Link>
            </p>
            <Link
              href="/privacy"
              prefetch={false}
              className="underline underline-offset-4 hover:text-ink"
            >
              Privacy
            </Link>
          </div>
        </div>

        {/* The picture window: an inset rounded panel on the other half, moving the other way. */}
        <div
          aria-hidden
          className={`absolute inset-y-3 left-1/2 hidden w-[calc(50%-0.75rem)] overflow-hidden rounded-[24px] bg-night md:block ${SLIDE} ${isSignup ? "md:translate-x-0" : "md:-translate-x-full"}`}
        >
          <PhotoScene key={mode} mode={mode} caption={copy.caption} />
        </div>
      </div>
    </main>
  );
}

// One photo per page (both from Unsplash, free licence).
const PHOTOS = { login: loginPhoto, signup: signupPhoto } as const;

// The photo with a centred caption. Decorative only (aria-hidden on the window).
function PhotoScene({ mode, caption }: { mode: Mode; caption: string }) {
  return (
    <div className="relative isolate h-full animate-fade-in motion-reduce:animate-none">
      <Image
        src={PHOTOS[mode]}
        alt=""
        fill
        placeholder="blur"
        sizes="(min-width: 1024px) 500px, 50vw"
        className="-z-10 object-cover object-[center_20%]"
      />
      {/* Fades the bottom to near-black, so the white caption stays readable. */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,transparent_50%,rgb(17_19_17/0.9))]" />
      <p className="absolute inset-x-0 bottom-0 animate-rise p-10 text-center font-display text-[42px] text-balance leading-[1.08] font-medium tracking-[-0.01em] text-surface italic [animation-delay:750ms] motion-reduce:animate-none">
        {caption}
      </p>
    </div>
  );
}
