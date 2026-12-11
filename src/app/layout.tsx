import type { Metadata } from "next";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { Manrope, Inter } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { db } from "@/lib/cms/db";
import { getSiteContent, getHeaderContent, getFooterContent, getMobileNav } from "@/lib/cms/content";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteContent();
  const base = process.env.NEXT_PUBLIC_SITE_URL;
  if (!base) throw new Error("NEXT_PUBLIC_SITE_URL is required.");
  return {
    metadataBase: new URL(base),
    title: { default: site.name, template: `%s | ${site.name}` },
    description: site.description,
    openGraph: {
      title: site.name,
      description: site.tagline,
      type: "website",
      locale: "en_US",
      siteName: site.name,
    },
    icons: { icon: site.icon },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await bootstrapCms();
  const site = await getSiteContent();
  const headerContent = await getHeaderContent();
  const footerContent = await getFooterContent();
  const mobileNav = await getMobileNav();
  const menus = (await db.prepare(`SELECT * FROM menus WHERE is_enabled=? ORDER BY location, sort_order, label`).all(1)) as any[];
  const header = menus.filter((m) => m.location === "header").map((m) => ({ label: m.label, href: m.url }));
  const footer = menus.filter((m) => m.location === "footer").map((m) => ({ label: m.label, href: m.url }));

  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <body className="font-body antialiased">
        <noscript>
          <style>{`.reveal{opacity:1 !important;transform:none !important}.rise,.fade{opacity:1 !important;transform:none !important;animation:none !important}`}</style>
        </noscript>
        <SiteChrome
          header={header}
          footer={footer}
          site={site}
          headerContent={headerContent}
          footerContent={footerContent}
          mobileNav={mobileNav}
        >
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
