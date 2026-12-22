import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { Message } from "@/components/ui/Message";
import { Highlight } from "@/components/ui/PageHero";

// The 404 message. It is the same for an unknown address, a deleted analysis, someone else's
// analysis and a share link that was switched off, so it never reveals which one it was
// (security.md §11).
export function NotFoundMessage() {
  return (
    <Message
      art={<Big404 />}
      title={
        <>
          This page is a <Highlight>0% match.</Highlight>
        </>
      }
      actions={
        <>
          <Link href="/" className={buttonClass("accent")}>
            Go to the home page
          </Link>
          <Link href="/dashboard" prefetch={false} className={buttonClass("secondary")}>
            Open your dashboard
          </Link>
        </>
      }
    >
      <p>
        We couldn&apos;t find it. The address may have a typo, or the page was deleted or is no
        longer shared.
      </p>
    </Message>
  );
}

// "404" with a nearly empty score ring as the zero.
function Big404() {
  return (
    <div className="flex items-center justify-center gap-2 text-[7rem] leading-none font-extrabold tracking-tight sm:gap-3 sm:text-[10rem]">
      4
      <svg viewBox="0 0 100 100" className="size-24 sm:size-36">
        <circle cx="50" cy="50" r="42" fill="none" strokeWidth="14" className="stroke-night" />
        <path
          d="M50 8 A42 42 0 0 1 71 13.6"
          fill="none"
          strokeWidth="14"
          strokeLinecap="round"
          className="stroke-lime"
        />
      </svg>
      4
    </div>
  );
}
