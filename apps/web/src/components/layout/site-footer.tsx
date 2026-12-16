import { Container } from "@canaveda/ui";
import Image from "next/image";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme/theme-toggle";

const footerColumns = [
  {
    heading: "Explore",
    links: [
      { href: "/shop", label: "Shop" },
      { href: "/collections", label: "Collections" },
      { href: "/materials", label: "Materials" },
      { href: "/about", label: "About" },
    ],
  },
  {
    heading: "Account",
    links: [
      { href: "/cart", label: "Cart" },
      { href: "/account", label: "Account" },
      { href: "/account/orders", label: "Orders" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Container>
        <div className="grid gap-12 py-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16 lg:py-20">
          <div className="max-w-md">
            <Link href="/" aria-label="CANAVEDA home" className="inline-flex">
              <Image
                src="/brand/canaveda-wordmark.svg"
                alt=""
                width={1011}
                height={148}
                unoptimized
                className="h-6 w-auto transition-opacity duration-200 hover:opacity-80 dark:brightness-0 dark:invert sm:h-7"
              />
            </Link>
            <p className="mt-6 font-display text-3xl leading-[1.05] tracking-[-0.02em] text-foreground sm:text-4xl">
              Natural fibre, considered.
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              From fibre study to yarn, fabric and finished pieces, CANAVEDA works with the
              character of natural materials.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:justify-items-end lg:gap-x-14">
            {footerColumns.map((column) => (
              <nav key={column.heading} aria-label={column.heading}>
                <p className="text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                  {column.heading}
                </p>
                <ul className="mt-4 grid gap-3">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-foreground/80 transition-colors duration-200 hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <div className="col-span-2 sm:col-span-1">
              <p className="text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                Appearance
              </p>
              <div className="mt-4">
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-border py-6 pr-14 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:pr-16">
          <p>© 2026 CANAVEDA</p>
          <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/privacy" className="transition-colors duration-200 hover:text-foreground">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors duration-200 hover:text-foreground">
              Terms of Service
            </Link>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
