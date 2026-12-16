"use client";

import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@canaveda/ui";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  markOrderPaid,
  saveOrderNote,
  updateFulfillment,
  updateOrderStatus,
} from "@/app/admin/orders/actions";
import type { AdminOrderDetail } from "@/lib/admin-orders";

export function AdminOrderPanel({ order }: { order: AdminOrderDetail }) {
  const router = useRouter();
  const [status, setStatus] = useState(order.status);
  const [fulfillmentStatus, setFulfillmentStatus] = useState(
    order.fulfillment?.status ?? "unfulfilled",
  );
  const [carrier, setCarrier] = useState(order.fulfillment?.carrier ?? "");
  const [trackingNumber, setTrackingNumber] = useState(order.fulfillment?.trackingNumber ?? "");
  const [trackingUrl, setTrackingUrl] = useState(order.fulfillment?.trackingUrl ?? "");
  const [internalNote, setInternalNote] = useState(order.internalNote ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function run(
    key: string,
    action: () => Promise<{ ok: boolean; error?: string }>,
    message: string,
  ) {
    setBusy(key);
    setError(null);
    setNotice(null);

    try {
      const result = await action();

      if (!result.ok) {
        setError(result.error ?? "The order could not be updated.");
        return;
      }

      setNotice(message);
      router.refresh();
    } catch {
      setError("The order could not be updated. Check the connection and try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid gap-6">
      {error ? (
        <Alert variant="danger">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      {notice ? (
        <Alert variant="success">
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Order status</CardTitle>
          <CardDescription>
            Cancelling an order restocks its items. Delivered orders use a return instead.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="grid gap-2">
              <Label htmlFor="order-status">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger id="order-status" className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="fulfilled">Fulfilled</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              type="button"
              loading={busy === "status"}
              onClick={() =>
                run(
                  "status",
                  () =>
                    updateOrderStatus({
                      orderNumber: order.orderNumber,
                      status: status as "confirmed" | "processing" | "fulfilled" | "cancelled",
                    }),
                  "Order status saved.",
                )
              }
            >
              Save status
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
            <div>
              <p className="text-sm font-medium">Payment: {order.paymentStatus}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                This records a manual confirmation. No money is moved.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              loading={busy === "paid"}
              disabled={order.paymentStatus === "paid" || order.paymentStatus === "refunded"}
              onClick={() =>
                run(
                  "paid",
                  () => markOrderPaid({ orderNumber: order.orderNumber }),
                  "Payment marked paid.",
                )
              }
            >
              Mark paid
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Fulfilment</CardTitle>
          <CardDescription>
            Tracking details are shown to the customer when the order page is opened.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="fulfillment-status">Status</Label>
              <Select value={fulfillmentStatus} onValueChange={setFulfillmentStatus}>
                <SelectTrigger id="fulfillment-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unfulfilled">Unfulfilled</SelectItem>
                  <SelectItem value="preparing">Preparing</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Field id="carrier" label="Carrier">
              <Input
                value={carrier}
                maxLength={120}
                onChange={(event) => setCarrier(event.target.value)}
              />
            </Field>
            <Field id="tracking-number" label="Tracking number">
              <Input
                value={trackingNumber}
                maxLength={120}
                onChange={(event) => setTrackingNumber(event.target.value)}
              />
            </Field>
            <Field id="tracking-url" label="Tracking URL">
              <Input
                value={trackingUrl}
                maxLength={500}
                placeholder="https://"
                onChange={(event) => setTrackingUrl(event.target.value)}
              />
            </Field>
          </div>
          <div>
            <Button
              type="button"
              loading={busy === "fulfillment"}
              onClick={() =>
                run(
                  "fulfillment",
                  () =>
                    updateFulfillment({
                      orderNumber: order.orderNumber,
                      status: fulfillmentStatus as
                        "unfulfilled" | "preparing" | "shipped" | "delivered" | "cancelled",
                      carrier,
                      trackingNumber,
                      trackingUrl,
                    }),
                  "Fulfilment saved.",
                )
              }
            >
              Save fulfilment
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Internal note</CardTitle>
          <CardDescription>Only staff can see this note.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Textarea
            value={internalNote}
            rows={4}
            maxLength={2000}
            onChange={(event) => setInternalNote(event.target.value)}
          />
          <div>
            <Button
              type="button"
              variant="outline"
              loading={busy === "note"}
              onClick={() =>
                run(
                  "note",
                  () =>
                    saveOrderNote({
                      orderNumber: order.orderNumber,
                      internalNote,
                    }),
                  "Note saved.",
                )
              }
            >
              Save note
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
