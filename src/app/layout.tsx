import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Devanagari } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PRE_PAINT_THEME_SCRIPT } from "@/lib/themeCache";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ThodaFit — 0.1% Better Every Day",
  description:
    "Offline-first, zero-guilt personal health register and sports companion.",
  applicationName: "ThodaFit",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "ThodaFit",
  },
};

export const viewport: Viewport = {
  themeColor: "#3E7C59",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="default"
      data-mode="light"
      className={`${inter.variable} ${notoDevanagari.variable}`}
      suppressHydrationWarning
    >
      <head>
        <Script
          id="thodafit-theme-cache"
          strategy="beforeInteractive"
        >
          {PRE_PAINT_THEME_SCRIPT}
        </Script>
      </head>
      <body suppressHydrationWarning>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
