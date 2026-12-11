"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { contentIcons } from "@/lib/content-icons";

export function MobileNav({ tabs }: { tabs: { href: string; label: string; icon: string }[] }) {
  const pathname = usePathname() || "";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      <div className="mobile-nav__track">
        {tabs.map((tab) => {
          const Icon = contentIcons[tab.icon];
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
