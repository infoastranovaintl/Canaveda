import { can } from "@canaveda/auth";
import { isRole } from "@canaveda/domain";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import type { PortalLink } from "@/components/portal/portal-shell";
import { requireSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Admin Portal", template: "%s · CANAVEDA Admin" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  const role = isRole(session.user.role) ? session.user.role : null;

  if (!role || role === "customer") {
    notFound();
  }

  const links: PortalLink[] = [
    { href: "/admin", label: "Dashboard", icon: "overview", group: "Overview" },
    ...(can(role, "products:read")
      ? [
          {
            href: "/admin/catalogue",
            label: "Catalogue",
            icon: "catalogue" as const,
            group: "Operations",
          },
        ]
      : []),
    ...(can(role, "orders:read")
      ? [
          {
            href: "/admin/orders",
            label: "Orders",
            icon: "orders" as const,
            group: "Operations",
          },
          {
            href: "/admin/returns",
            label: "Returns",
            icon: "returns" as const,
            group: "Operations",
          },
        ]
      : []),
    ...(can(role, "media:read")
      ? [
          {
            href: "/admin/media",
            label: "Media",
            icon: "media" as const,
            group: "Operations",
          },
        ]
      : []),
    ...(can(role, "content:read")
      ? [
          {
            href: "/admin/content",
            label: "Content",
            icon: "content" as const,
            group: "Site",
          },
        ]
      : []),
    ...(can(role, "settings:read")
      ? [
          {
            href: "/admin/settings",
            label: "Settings",
            icon: "settings" as const,
            group: "Site",
          },
        ]
      : []),
  ];

  return (
    <AdminShell
      name={session.user.name || "Admin"}
      email={session.user.email}
      role={role ?? "user"}
      links={links}
    >
      {children}
    </AdminShell>
  );
}
