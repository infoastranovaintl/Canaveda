import { Button, Container } from "@canaveda/ui";
import type { Metadata } from "next";
import Link from "next/link";

import { ReturnsManager } from "@/components/admin/returns/returns-manager";
import { requirePermission } from "@/lib/auth";
import { getAdminReturns } from "@/lib/admin-orders";

export const metadata: Metadata = {
  title: "Returns",
};

export const dynamic = "force-dynamic";

export default async function AdminReturnsPage() {
  await requirePermission("orders:read");
  const returns = await getAdminReturns();

  return (
    <Container className="py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Returns</h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Approve, receive and record returns. Refunds are manual and are not sent to a payment
            provider.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/orders">Orders</Link>
        </Button>
      </div>
      <div className="mt-8">
        <ReturnsManager returns={returns} />
      </div>
    </Container>
  );
}
