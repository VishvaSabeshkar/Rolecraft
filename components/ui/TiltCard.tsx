"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

const MAX_TILT = 5; // degrees

type TiltCardProps = { children: ReactNode; className?: string };

// A card that leans toward the mouse. It stays flat on touch screens, for people who
// prefer reduced motion, and while someone is typing in it.
export function TiltCard({ children, className = "" }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  function flatten() {
    if (cardRef.current) cardRef.current.style.transform = "";
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const card = cardRef.current;
    if (!card || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (card.querySelector("input:focus, textarea:focus")) return flatten();

    // Where the mouse is on the card, from -0.5 (left/top) to 0.5 (right/bottom).
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    card.style.transform = `rotateX(${-y * 2 * MAX_TILT}deg) rotateY(${x * 2 * MAX_TILT}deg)`;
  }

  return (
    // The outer box never moves, so the edge of the card can't slip away from the mouse.
    <div
      className="perspective-distant"
      onPointerMove={handlePointerMove}
      onPointerLeave={flatten}
      onFocus={flatten}
    >
      <div
        ref={cardRef}
        className={`rounded-card border border-line bg-surface shadow-modal transition-transform duration-200 ease-out ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
