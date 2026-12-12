import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { CookieConsent } from "@/components/site/cookie-consent";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "M2U Personality Buddy — The Art of Becoming", template: "%s · M2U Personality Buddy" },
  description:
    "M2U Personality Buddy is a personal growth space for ambitious young adults. Discover yourself, strengthen your voice, navigate new environments and turn ambition into action.",
  applicationName: "M2U Personality Buddy",
  openGraph: {
    type: "website",
    siteName: "M2U Personality Buddy",
    title: "M2U Personality Buddy — The Art of Becoming",
    description: "Your journey starts with you. Become more confident in who you are, how you express yourself and where you want to go.",
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#101A2B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={manrope.variable}>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-white">
          Skip to content
        </a>
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
