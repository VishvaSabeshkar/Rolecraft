"use client";

import type { MouseEvent, ReactNode } from "react";

type SectionLinkProps = { to: string; className?: string; children: ReactNode };

// A link that scrolls to a section of this page without changing the address in the browser.
// It is still a real link underneath, so it also works before the JavaScript has loaded.
export function SectionLink({ to, className, children }: SectionLinkProps) {
  function handleClick(event: MouseEvent) {
    // Ctrl, Shift or Cmd + click opens a new tab or window: leave that to the browser.
    if (event.ctrlKey || event.shiftKey || event.metaKey) return;
    const section = document.getElementById(to);
    if (!section) return;
    event.preventDefault();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    // Keyboard and screen reader users continue from the section, not from the header.
    section.focus({ preventScroll: true });
  }

  return (
    <a href={`#${to}`} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}
