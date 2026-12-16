"use client";

import { cn } from "@canaveda/ui";
import {
  ChevronRight,
  FileText,
  Images,
  LayoutDashboard,
  MapPin,
  Menu,
  Package,
  RotateCcw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const icons = {
  overview: LayoutDashboard,
  catalogue: Package,
  orders: ShoppingBag,
  returns: RotateCcw,
  content: FileText,
  media: Images,
  settings: Settings,
  addresses: MapPin,
  account: User,
  admin: ShieldCheck,
} as const;

export type PortalIconName = keyof typeof icons;

export interface PortalLink {
  href: string;
  label: string;
  icon: PortalIconName;
  group?: string;
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);

  if (parts.length === 0) {
    return "CA";
  }

  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

function humanizeRole(role: string): string {
  return role.replaceAll("_", " ");
}

function isLinkActive(pathname: string, portalHome: string, href: string): boolean {
  if (href === portalHome) {
    return pathname === portalHome;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function PortalShell({
  children,
  name,
  email,
  role,
  portal,
  links,
  footerNote,
}: {
  children: React.ReactNode;
  name: string;
  email: string;
  role: string;
  portal: "account" | "admin";
  links: PortalLink[];
  footerNote?: string;
}) {
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const portalHome = portal === "admin" ? "/admin" : "/account";
  const portalLabel = portal === "admin" ? "Admin studio" : "Account";
  const activeLink = links.find((link) => isLinkActive(pathname, portalHome, link.href));
  const currentLabel = activeLink?.label ?? portalLabel;

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const groups = links.reduce<{ label: string | undefined; items: PortalLink[] }[]>(
    (accumulator, link) => {
      const existing = accumulator.find((group) => group.label === link.group);

      if (existing) {
        existing.items.push(link);
      } else {
        accumulator.push({ label: link.group, items: [link] });
      }

      return accumulator;
    },
    [],
  );

  const Navigation = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav
      className="flex flex-1 flex-col gap-4 overflow-y-auto p-3"
      aria-label={`${portalLabel} navigation`}
    >
      {groups.map((group, groupIndex) => (
        <div key={group.label ?? `group-${groupIndex}`} className="grid gap-0.5">
          {group.label ? (
            <p className="px-3 pb-1.5 text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
              {group.label}
            </p>
          ) : null}
          {group.items.map((link) => {
            const Icon = icons[link.icon];
            const active = isLinkActive(pathname, portalHome, link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                  active
                    ? "bg-primary font-medium text-primary-foreground shadow-soft"
                    : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="flex-1 truncate">{link.label}</span>
                <ChevronRight
                  className={cn(
                    "size-3.5 shrink-0 opacity-0 transition-opacity",
                    active ? "opacity-60" : "group-hover:opacity-60",
                  )}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  const IdentityCard = () => (
    <div className="rounded-2xl border border-border bg-background p-3">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted font-display text-sm font-medium text-foreground">
          {initialsFor(name)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
          <p className="truncate text-xs text-muted-foreground">{email}</p>
        </div>
      </div>
      <p className="mt-3 flex items-center gap-1.5 border-t border-border pt-2.5 text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
        <ShieldCheck className="size-3 text-accent" aria-hidden="true" />
        {humanizeRole(role)}
      </p>
    </div>
  );

  const SidebarFooter = () => (
    <div className="mt-auto space-y-3 border-t border-border p-4">
      <IdentityCard />
      <SignOutButton className="w-full justify-center" />
      {footerNote ? (
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground">{footerNote}</p>
      ) : null}
    </div>
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside
        data-lenis-prevent
        className="hidden min-h-0 border-r border-border bg-surface lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto"
      >
        <div className="border-b border-border px-5 py-5">
          <Link href={portalHome} className="group flex items-center justify-between gap-3">
            <span>
              <span className="block font-display text-lg font-medium tracking-[0.16em] text-foreground uppercase">
                Canaveda
              </span>
              <span className="mt-1 block text-xs tracking-wide text-muted-foreground">
                {portalLabel}
              </span>
            </span>
            {portal === "admin" ? (
              <span className="flex size-9 items-center justify-center rounded-xl border border-border bg-background text-accent">
                <ShieldCheck className="size-4" aria-hidden="true" />
              </span>
            ) : (
              <span className="flex size-9 items-center justify-center rounded-xl border border-border bg-background text-accent">
                <User className="size-4" aria-hidden="true" />
              </span>
            )}
          </Link>
        </div>

        <div className="pt-4">
          <Navigation />
        </div>

        <SidebarFooter />
      </aside>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            className="absolute inset-0 bg-overlay/55 backdrop-blur-[2px]"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <aside
            data-lenis-prevent
            className="absolute inset-y-0 left-0 flex w-[292px] max-w-[calc(100vw-3rem)] flex-col overflow-y-auto border-r border-border bg-surface shadow-lifted"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-4">
              <Link href={portalHome} className="block" onClick={() => setOpen(false)}>
                <p className="font-display text-base font-medium tracking-[0.16em] text-foreground uppercase">
                  Canaveda
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{portalLabel}</p>
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex size-9 items-center justify-center rounded-full border border-border text-foreground"
                aria-label="Close menu"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex flex-1 flex-col">
              <Navigation onNavigate={() => setOpen(false)} />
              <SidebarFooter />
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main column */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:h-dvh lg:overflow-hidden">
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border text-foreground lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-4" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-muted-foreground sm:inline">{portalLabel}</span>
              <span className="hidden text-border-strong sm:inline" aria-hidden="true">
                /
              </span>
              <span className="truncate font-medium text-foreground">{currentLabel}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground sm:size-auto sm:gap-2 sm:px-3.5 sm:py-2"
              aria-label="View storefront"
              title="View storefront"
            >
              <Store className="size-3.5" aria-hidden="true" />
              <span className="hidden text-xs font-medium sm:inline">View storefront</span>
            </Link>
            <ThemeToggle compact />
          </div>
        </header>

        <main
          id="main"
          data-lenis-prevent
          className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
