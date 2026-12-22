import type { ReactNode } from "react";
import { Aurora } from "@/components/ui/Aurora";
import { LogoPill } from "@/components/ui/LogoPill";

type MessageProps = {
  // Decoration above the headline, e.g. the big 404. Hidden from screen readers.
  art?: ReactNode;
  title: ReactNode;
  children: ReactNode;
  // Buttons and links under the text.
  actions: ReactNode;
};

// One big centred message. Used by the 404 pages and the error page.
export function Message({ art, title, children, actions }: MessageProps) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 py-12 text-center">
      {art && <div aria-hidden>{art}</div>}
      <h1 className="max-w-3xl text-4xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-5xl">
        {title}
      </h1>
      <div className="flex max-w-md flex-col gap-3 text-pretty text-ink-muted sm:text-lg">
        {children}
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-3">{actions}</div>
    </main>
  );
}

// Logo and background for a message that fills the whole screen. Private pages don't need
// it: their layout already has the nav bar and the background.
export function MessageFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate mx-auto flex min-h-dvh max-w-content flex-col px-4 py-6 sm:px-6 sm:py-8">
      <Aurora className="fixed inset-0" />
      <header>
        <LogoPill />
      </header>
      {children}
    </div>
  );
}
