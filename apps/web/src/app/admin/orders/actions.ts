"use server";

import {
  auditLogs,
  fulfillments,
  inventory,
  inventoryMovements,
  orderItems,
  orders,
  payments,
} from "@canaveda/database";
import {
  fulfillmentUpdateSchema,
  markOrderPaidSchema,
  orderNoteSchema,
  orderStatusUpdateSchema,
} from "@canaveda/validation";
import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { getAuthorizedSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export type OrderActionResult = { ok: true } | { ok: false; error: string };

function actionError(error: unknown): OrderActionResult {
  if (
    error instanceof Error &&
    (error.message === "Sign in to continue." ||
      error.message.startsWith("You do not have permission"))
  ) {
    return { ok: false, error: error.message };
  }

  return { ok: false, error: "The order could not be updated. Try again." };
}

async function orderByNumber(orderNumber: string) {
  const [order] = await getDb()
    .select()
    .from(orders)
    .where(eq(orders.orderNumber, orderNumber))
    .limit(1);

  return order ?? null;
}

export async function updateOrderStatus(input: unknown): Promise<OrderActionResult> {
  try {
    const session = await getAuthorizedSession("orders:update");
    const parsed = orderStatusUpdateSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: "Choose a valid order status." };
    }

    const order = await orderByNumber(parsed.data.orderNumber);

    if (!order) {
      return { ok: false, error: "This order does not exist." };
    }

    if (order.status === "refunded") {
      return { ok: false, error: "A refunded order cannot be reopened." };
    }

    if (order.status === "cancelled" && parsed.data.status !== "cancelled") {
      return { ok: false, error: "A cancelled order cannot be reopened." };
    }

    if (parsed.data.status === "cancelled") {
      if (order.status === "cancelled") {
        return { ok: true };
      }

      if (order.fulfillmentStatus === "delivered" || order.status === "fulfilled") {
        return {
          ok: false,
          error: "A delivered order needs a return. It cannot be cancelled here.",
        };
      }

      const items = await getDb()
        .select({
          variantId: orderItems.variantId,
          quantity: orderItems.quantity,
        })
        .from(orderItems)
        .where(eq(orderItems.orderId, order.id));

      const now = new Date();

      for (const item of items) {
        if (!item.variantId) continue;

        const [stock] = await getDb()
          .select({ quantity: inventory.quantity })
          .from(inventory)
          .where(eq(inventory.variantId, item.variantId))
          .limit(1);

        if (!stock) continue;

        await getDb()
          .update(inventory)
          .set({ quantity: stock.quantity + item.quantity, updatedAt: now })
          .where(eq(inventory.variantId, item.variantId));

        await getDb()
          .insert(inventoryMovements)
          .values({
            variantId: item.variantId,
            orderId: order.id,
            actorId: session.user.id,
            delta: item.quantity,
            reason: "order_cancelled",
            note: `Order ${order.orderNumber} cancelled.`,
          });
      }
    }

    await getDb()
      .update(orders)
      .set({ status: parsed.data.status, updatedAt: new Date() })
      .where(eq(orders.id, order.id));

    await getDb()
      .insert(auditLogs)
      .values({
        actorId: session.user.id,
        action: "order.status",
        entityType: "order",
        entityId: order.id,
        metadata: { from: order.status, to: parsed.data.status },
      });

    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${order.orderNumber}`);
    revalidatePath(`/account/orders/${order.orderNumber}`);

    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

export async function markOrderPaid(input: unknown): Promise<OrderActionResult> {
  try {
    const session = await getAuthorizedSession("orders:update");
    const parsed = markOrderPaidSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: "Choose a valid order." };
    }

    const order = await orderByNumber(parsed.data.orderNumber);

    if (!order) {
      return { ok: false, error: "This order does not exist." };
    }

    if (order.paymentStatus === "paid") {
      return { ok: true };
    }

    if (order.paymentStatus === "refunded") {
      return { ok: false, error: "A refunded payment cannot be marked paid." };
    }

    await getDb()
      .update(payments)
      .set({ status: "paid", updatedAt: new Date() })
      .where(eq(payments.orderId, order.id));

    await getDb()
      .update(orders)
      .set({
        paymentStatus: "paid",
        status: order.status === "pending" ? "confirmed" : order.status,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, order.id));

    await getDb()
      .insert(auditLogs)
      .values({
        actorId: session.user.id,
        action: "order.payment_confirmed",
        entityType: "order",
        entityId: order.id,
        metadata: { method: "manual" },
      });

    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${order.orderNumber}`);
    revalidatePath(`/account/orders/${order.orderNumber}`);

    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateFulfillment(input: unknown): Promise<OrderActionResult> {
  try {
    const session = await getAuthorizedSession("orders:update");
    const parsed = fulfillmentUpdateSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Check the delivery details.",
      };
    }

    const order = await orderByNumber(parsed.data.orderNumber);

    if (!order) {
      return { ok: false, error: "This order does not exist." };
    }

    if (order.status === "cancelled") {
      return { ok: false, error: "A cancelled order cannot be shipped." };
    }

    const now = new Date();
    const [existing] = await getDb()
      .select({ id: fulfillments.id, shippedAt: fulfillments.shippedAt })
      .from(fulfillments)
      .where(eq(fulfillments.orderId, order.id))
      .orderBy(desc(fulfillments.createdAt))
      .limit(1);
    const shipped = parsed.data.status === "shipped" || parsed.data.status === "delivered";
    const values = {
      carrier: parsed.data.carrier || null,
      trackingNumber: parsed.data.trackingNumber || null,
      trackingUrl: parsed.data.trackingUrl || null,
      status: parsed.data.status,
      shippedAt: shipped ? (existing?.shippedAt ?? now) : null,
      deliveredAt: parsed.data.status === "delivered" ? now : null,
      updatedAt: now,
    };

    if (existing) {
      await getDb().update(fulfillments).set(values).where(eq(fulfillments.id, existing.id));
    } else {
      await getDb()
        .insert(fulfillments)
        .values({ orderId: order.id, ...values });
    }

    await getDb()
      .update(orders)
      .set({
        fulfillmentStatus: parsed.data.status,
        status: parsed.data.status === "delivered" ? "fulfilled" : order.status,
        updatedAt: now,
      })
      .where(eq(orders.id, order.id));

    await getDb()
      .insert(auditLogs)
      .values({
        actorId: session.user.id,
        action: "order.fulfillment",
        entityType: "order",
        entityId: order.id,
        metadata: {
          status: parsed.data.status,
          carrier: parsed.data.carrier,
          trackingNumber: parsed.data.trackingNumber,
        },
      });

    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${order.orderNumber}`);
    revalidatePath(`/account/orders/${order.orderNumber}`);

    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

export async function saveOrderNote(input: unknown): Promise<OrderActionResult> {
  try {
    const session = await getAuthorizedSession("orders:update");
    const parsed = orderNoteSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: "The note is too long." };
    }

    const order = await orderByNumber(parsed.data.orderNumber);

    if (!order) {
      return { ok: false, error: "This order does not exist." };
    }

    await getDb()
      .update(orders)
      .set({ internalNote: parsed.data.internalNote || null, updatedAt: new Date() })
      .where(eq(orders.id, order.id));

    await getDb().insert(auditLogs).values({
      actorId: session.user.id,
      action: "order.note",
      entityType: "order",
      entityId: order.id,
    });

    revalidatePath(`/admin/orders/${order.orderNumber}`);

    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}
