import { PortalShell, type PortalLink } from "@/components/portal/portal-shell";

export function AdminShell({
  children,
  name,
  email,
  role,
  links,
}: {
  children: React.ReactNode;
  name: string;
  email: string;
  role: string;
  links: PortalLink[];
}) {
  return (
    <PortalShell
      portal="admin"
      name={name}
      email={email}
      role={role}
      links={links}
      footerNote="Studio workspace for catalogue, orders and storefront content."
    >
      {children}
    </PortalShell>
  );
}
