import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";

// next/font downloads Manrope at build time and serves it from our own domain,
// so no request goes to Google Fonts (works with our font-src 'self' CSP).
const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});

// Italic serif, used only for big captions (e.g. on the login/signup photo).
const fraunces = Fraunces({
  subsets: ["latin"],
  style: "italic",
  display: "swap",
  variable: "--font-fraunces",
});

export const metadata: Metadata = {
  title: "RoleCraft",
  description: "Your experience, framed for the role ahead.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} ${fraunces.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
