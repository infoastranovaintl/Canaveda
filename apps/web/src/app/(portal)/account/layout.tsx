import { isRole } from "@canaveda/domain";
import { redirect } from "next/navigation";

import { AccountShell } from "@/components/store/account-shell";
import { requireSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  const role = isRole(session.user.role) ? session.user.role : null;
  const isAdmin = role !== null && role !== "customer";

  if (isAdmin) {
    redirect("/admin");
  }

  return (
    <AccountShell name={session.user.name || "Account"} email={session.user.email} isAdmin={false}>
      {children}
    </AccountShell>
  );
}
