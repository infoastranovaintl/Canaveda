"use client";

import { Container } from "@canaveda/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin/catalogue", label: "Products" },
  { href: "/admin/catalogue/categories", label: "Categories" },
  { href: "/admin/catalogue/collections", label: "Collections" },
];

export default function CatalogueLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";

  return (
    <>
      <div className="border-b border-border">
        <Container>
          <nav aria-label="Catalogue sections" className="flex flex-wrap gap-1 py-3">
            {links.map((link) => {
              const active =
                link.href === "/admin/catalogue"
                  ? pathname === link.href ||
                    (/^\/admin\/catalogue\/[^/]+$/.test(pathname) &&
                      pathname !== "/admin/catalogue/categories" &&
                      pathname !== "/admin/catalogue/collections")
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                      : "rounded-full px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </Container>
      </div>
      {children}
    </>
  );
}
