"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { Footer } from "@/components/layout/Footer";
import { BackToTop } from "@/components/shared/BackToTop";

type NavLink = { label: string; href: string };

export function SiteChrome({
  header,
  footer,
  site,
  children,
}: {
  header?: NavLink[];
  footer?: NavLink[];
  site?: any;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "";
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <>
      <Header navLinks={header && header.length ? header : undefined} />
      <MobileNav />
      <main className="min-h-screen">{children}</main>
      <Footer site={site} nav={footer && footer.length ? footer : undefined} />
      <BackToTop />
    </>
  );
}
