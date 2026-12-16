import { Badge, Button, Container } from "@canaveda/ui";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { requireSession } from "@/lib/auth";
import { getReturnsForUser } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Returns",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

function returnStatusVariant(status: string) {
  if (status === "requested") return "warning" as const;
  if (status === "rejected") return "danger" as const;
  if (status === "approved" || status === "received") return "accent" as const;
  if (status === "refunded") return "success" as const;
  return "neutral" as const;
}

export default async function ReturnsPage() {
  const session = await requireSession();
  const returns = await getReturnsForUser(session.user.id);

  return (
    <main id="main">
      <Container className="py-8 lg:py-12">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
              Account
            </p>
            <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">Returns</h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Track return requests you have opened from delivered orders. Staff review every
              request before an item is sent back.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/account/orders">View orders</Link>
          </Button>
        </header>

        {returns.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-surface-muted text-muted-foreground">
              <RotateCcw className="size-5" aria-hidden="true" />
            </div>
            <p className="mt-4 font-display text-2xl">No return requests</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              If something is not right with a delivered order, open the order and request a return
              from there.
            </p>
          </div>
        ) : (
          <ul className="mt-8 grid gap-4">
            {returns.map((entry) => (
              <li
                key={entry.id}
                className="rounded-2xl border border-border bg-surface p-5 transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-soft sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/account/orders/${entry.orderNumber}`}
                        className="font-medium text-foreground underline-offset-4 hover:underline"
                      >
                        {entry.orderNumber}
                      </Link>
                      <Badge variant={returnStatusVariant(entry.status)} className="capitalize">
                        {entry.status}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      Requested {dateFormatter.format(new Date(entry.requestedAt))}
                      {entry.resolvedAt
                        ? ` · Resolved ${dateFormatter.format(new Date(entry.resolvedAt))}`
                        : ""}
                    </p>
                  </div>
                  <Link
                    href={`/account/orders/${entry.orderNumber}`}
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    View order
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                      Reason
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground">{entry.reason}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                      Items
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                      {entry.items
                        .map((item) => `${item.quantity} × ${item.productName}`)
                        .join(", ") || "No items recorded"}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </main>
  );
}
