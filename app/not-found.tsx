import type { Metadata } from "next";
import { MessageFrame } from "@/components/ui/Message";
import { NotFoundMessage } from "@/components/ui/NotFoundMessage";

// Next.js adds noindex to 404 pages by itself.
export const metadata: Metadata = { title: "Page not found | RoleCraft" };

// Unknown addresses, and share links that are wrong or switched off.
export default function NotFound() {
  return (
    <MessageFrame>
      <NotFoundMessage />
    </MessageFrame>
  );
}
