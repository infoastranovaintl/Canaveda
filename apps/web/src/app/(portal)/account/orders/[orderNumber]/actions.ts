"use server";

import { orderItems, orders, returnItems, returns } from "@canaveda/database";
import { returnRequestSchema } from "@canaveda/validation";
import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { getSession } from "@/lib/auth";
import { getTransactionDb } from "@/lib/db";

export type ReturnRequestResult = { ok: true } | { ok: false; error: string };

class ReturnError extends Error {}

export async function requestReturn(input: unknown): Promise<ReturnRequestResult> {
  const session = await getSession();

  if (!session) {
    return { ok: false, error: "Sign in to request a return." };
  }

  const parsed = returnRequestSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the return request.",
    };
  }

  const connection = getTransactionDb();

  try {
    await connection.db.transaction(async (tx) => {
      const [order] = await tx
        .select({ id: orders.id, fulfillmentStatus: orders.fulfillmentStatus })
        .from(orders)
        .where(
          and(eq(orders.orderNumber, parsed.data.orderNumber), eq(orders.userId, session.user.id)),
        )
        .limit(1);

      if (!order) {
        throw new ReturnError("This order does not exist.");
      }

      if (order.fulfillmentStatus !== "delivered") {
        throw new ReturnError("A return can be requested after delivery.");
      }

      const items = await tx
        .select({
          id: orderItems.id,
          quantity: orderItems.quantity,
          productName: orderItems.productName,
        })
        .from(orderItems)
        .where(eq(orderItems.orderId, order.id));

      const existingReturns = await tx
        .select({ id: returns.id })
        .from(returns)
        .where(
          and(
            eq(returns.orderId, order.id),
            inArray(returns.status, ["requested", "approved", "received", "refunded"]),
          ),
        );

      const existingItems =
        existingReturns.length === 0
          ? []
          : await tx
              .select({
                orderItemId: returnItems.orderItemId,
                quantity: returnItems.quantity,
              })
              .from(returnItems)
              .where(
                inArray(
                  returnItems.returnId,
                  existingReturns.map((entry) => entry.id),
                ),
              );

      const requested = new Map<string, number>();

      for (const entry of parsed.data.items) {
        const item = items.find((row) => row.id === entry.orderItemId);

        if (!item) {
          throw new ReturnError("One of the return items is not in this order.");
        }

        const already = existingItems
          .filter((row) => row.orderItemId === entry.orderItemId)
          .reduce((total, row) => total + row.quantity, 0);
        const previous = requested.get(entry.orderItemId) ?? 0;
        const next = previous + entry.quantity;

        if (next + already > item.quantity) {
          throw new ReturnError(
            `You can return up to ${item.quantity - already} of ${item.productName}.`,
          );
        }

        requested.set(entry.orderItemId, next);
      }

      const [created] = await tx
        .insert(returns)
        .values({
          orderId: order.id,
          userId: session.user.id,
          status: "requested",
          reason: parsed.data.reason,
        })
        .returning({ id: returns.id });

      if (!created) {
        throw new ReturnError("The return could not be created.");
      }

      await tx.insert(returnItems).values(
        parsed.data.items.map((entry) => ({
          returnId: created.id,
          orderItemId: entry.orderItemId,
          quantity: entry.quantity,
        })),
      );
    });

    revalidatePath(`/account/orders/${parsed.data.orderNumber}`);
    revalidatePath("/admin/returns");

    return { ok: true };
  } catch (error) {
    if (error instanceof ReturnError) {
      return { ok: false, error: error.message };
    }

    return { ok: false, error: "The return could not be requested. Try again." };
  } finally {
    await connection.close();
  }
}
