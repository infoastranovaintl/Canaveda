import { PortalShell, type PortalLink } from "@/components/portal/portal-shell";

export function AccountShell({
  children,
  name,
  email,
  isAdmin,
}: {
  children: React.ReactNode;
  name: string;
  email: string;
  isAdmin: boolean;
}) {
  const links: PortalLink[] = [
    { href: "/account", label: "Overview", icon: "overview", group: "Account" },
    { href: "/account/orders", label: "Orders", icon: "orders", group: "Account" },
    { href: "/account/returns", label: "Returns", icon: "returns", group: "Account" },
    { href: "/account/addresses", label: "Addresses", icon: "addresses", group: "Account" },
    ...(isAdmin
      ? [{ href: "/admin", label: "Admin portal", icon: "admin" as const, group: "Workspace" }]
      : []),
  ];

  return (
    <PortalShell
      portal="account"
      name={name}
      email={email}
      role={isAdmin ? "Administrator" : "Customer"}
      links={links}
      footerNote="Manage your orders, returns and delivery addresses."
    >
      {children}
    </PortalShell>
  );
}
