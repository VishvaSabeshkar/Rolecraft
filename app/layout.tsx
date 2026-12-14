import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

// next/font downloads Manrope at build time and serves it from our own domain,
// so no request goes to Google Fonts (works with our font-src 'self' CSP).
const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "RoleCraft",
  description: "Your experience, framed for the role ahead.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={manrope.variable}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
