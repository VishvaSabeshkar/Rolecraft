import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { env } from "@/lib/env";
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

// Defaults for every page. Each page sets its own title, and the link preview uses it too.
// The preview picture is app/opengraph-image.png: Next.js adds it to every page by itself.
export const metadata: Metadata = {
  // Turns the picture's path into a full https:// address, which link previews need.
  metadataBase: new URL(env.APP_URL),
  title: "RoleCraft",
  description:
    "Paste your CV and a job description. Get a match score, your missing skills and 3 tips to tailor your CV.",
  openGraph: { type: "website", siteName: "RoleCraft", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} ${fraunces.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
