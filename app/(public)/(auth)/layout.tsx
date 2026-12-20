import type { ReactNode } from "react";
import { AuthShell } from "@/components/auth/AuthShell";

// Shared by /login and /signup. Because both pages use this one layout, Next.js keeps the
// shell on screen when you switch between them, so the card can slide instead of reloading.
export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AuthShell>{children}</AuthShell>;
}
