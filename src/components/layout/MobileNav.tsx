"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Leaf, FlaskConical, Package, type LucideIcon } from "lucide-react";

const TABS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/natural-fibers", label: "Fibers", icon: Leaf },
  { href: "/technology", label: "Technology", icon: FlaskConical },
  { href: "/products", label: "Products", icon: Package },
];

export function MobileNav() {
  const pathname = usePathname() || "";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      <div className="mobile-nav__track">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`mobile-nav__item${active ? " is-active" : ""}`}
            >
              <Icon size={18} strokeWidth={active ? 2.2 : 1.8} aria-hidden />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
