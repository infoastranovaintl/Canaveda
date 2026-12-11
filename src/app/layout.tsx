import type { Metadata } from "next";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { Manrope, Inter } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getSetting } from "@/lib/cms/repo";
import { db } from "@/lib/cms/db";
import { ensureDb } from "@/lib/cms/schema";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.canaveda.com"),
  title: { default: "CANAVEDA | Natural Fiber Research & Development", template: "%s | CANAVEDA" },
  description: "Canaveda is a natural-fiber research and development company creating next-generation materials, textiles, food ingredients and finished products from hemp and regenerative natural fibers.",
  openGraph: { title: "CANAVEDA | Natural Fiber Research & Development", description: "Engineering the future of natural materials.", type: "website", locale: "en_US", siteName: "CANAVEDA" },
  icons: { icon: "/logo/logo.jpeg" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await bootstrapCms();
  ensureDb();
  const site = await getSetting("site", { name: "Canaveda", tagline: "Inspired by Nature, Made for Life", description: "", email: "info@canaveda.com", phone: "", address: "" });
  const menus = (await db.prepare(`SELECT * FROM menus WHERE is_enabled=? ORDER BY location, sort_order, label`).all(1)) as any[];
  const header = menus.filter(m=>m.location==="header").map(m=>({label:m.label, href:m.url}));
  const footer = menus.filter(m=>m.location==="footer").map(m=>({label:m.label, href:m.url}));
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <body className="font-body antialiased">
        <noscript>
          <style>{`.reveal{opacity:1 !important;transform:none !important}.rise,.fade{opacity:1 !important;transform:none !important;animation:none !important}`}</style>
        </noscript>
        <SiteChrome header={header} footer={footer} site={site}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
