import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { Analytics } from "@/components/analytics/analytics";
import { BackToTop } from "@/components/motion/back-to-top";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { ThemeScript } from "@/components/theme/theme-script";
import { getSiteUrl } from "@/lib/site";

import "@/styles/globals.css";

const geom = localFont({
  src: [
    {
      path: "./fonts/geom-latin-normal.woff2",
      weight: "300 900",
      style: "normal",
    },
    {
      path: "./fonts/geom-latin-italic.woff2",
      weight: "300 900",
      style: "italic",
    },
  ],
  variable: "--font-geom",
  display: "swap",
  fallback: ["sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  applicationName: "CANAVEDA",
  title: {
    default: "CANAVEDA — Natural fibre, considered",
    template: "%s — CANAVEDA",
  },
  description:
    "CANAVEDA works with hemp, nettle, flax, banana fibre and other natural fibres to develop considered textile products.",
  openGraph: {
    type: "website",
    siteName: "CANAVEDA",
    title: "CANAVEDA — Natural fibre, considered",
    description:
      "Natural fibre development with roots in Nepal. Hemp, nettle, flax, banana fibre and more.",
    url: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ec" },
    { media: "(prefers-color-scheme: dark)", color: "#0e120d" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={geom.variable}>
      <head>
        <ThemeScript />
      </head>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
        <BackToTop />
        <Analytics />
      </body>
    </html>
  );
}
