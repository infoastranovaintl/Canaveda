"use client";

import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
} from "@canaveda/ui";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { updateReturnStatus } from "@/app/admin/returns/actions";
import type { AdminReturn } from "@/lib/admin-orders";

export function ReturnsManager({ returns }: { returns: AdminReturn[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function change(entry: AdminReturn, status: string) {
    setBusyId(entry.id);
    setError(null);
    setNotice(null);

    try {
      const result = await updateReturnStatus({
        returnId: entry.id,
        status: status as "approved" | "rejected" | "received" | "refunded" | "cancelled",
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setNotice(`Return ${status}.`);
      router.refresh();
    } catch {
      setError("The return could not be updated. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  if (returns.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border-strong px-6 py-16 text-center">
        <p className="font-display text-2xl">No returns</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Customer return requests appear here after delivery.
        </p>
      </div>
    );
  }

  return (
    <div>
      {error ? (
        <Alert variant="danger" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      {notice ? (
        <Alert variant="success" className="mb-4">
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4">
        {returns.map((entry) => (
          <Card key={entry.id}>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{entry.orderNumber}</p>
                  <p className="text-sm text-muted-foreground">{entry.email}</p>
                </div>
                <Badge variant="outline">{entry.status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4">
              <p className="text-sm text-muted-foreground">{entry.reason}</p>
              <p className="text-sm">
                {entry.items.map((item) => `${item.quantity} × ${item.productName}`).join(", ")}
              </p>
              <p className="text-xs text-muted-foreground">
                Requested{" "}
                {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
                  new Date(entry.requestedAt),
                )}
                . Receiving a return restocks its items. Refund is recorded manually; no money moves
                from this screen.
              </p>

              <div className="flex flex-wrap gap-2">
                {entry.status === "requested" ? (
                  <>
                    <Button
                      size="sm"
                      disabled={busyId === entry.id}
                      onClick={() => change(entry, "approved")}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === entry.id}
                      onClick={() => change(entry, "rejected")}
                    >
                      Reject
                    </Button>
                  </>
                ) : null}
                {entry.status === "approved" ? (
                  <Button
                    size="sm"
                    disabled={busyId === entry.id}
                    onClick={() => change(entry, "received")}
                  >
                    Mark received and restock
                  </Button>
                ) : null}
                {entry.status === "received" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === entry.id}
                    onClick={() => change(entry, "refunded")}
                  >
                    Mark refunded
                  </Button>
                ) : null}
                {entry.status === "requested" || entry.status === "approved" ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busyId === entry.id}
                    onClick={() => change(entry, "cancelled")}
                  >
                    Cancel return
                  </Button>
                ) : null}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
