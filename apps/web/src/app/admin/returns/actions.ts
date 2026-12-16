"use server";

import {
  auditLogs,
  inventory,
  inventoryMovements,
  orderItems,
  returns,
  returnItems,
} from "@canaveda/database";
import { returnStatusUpdateSchema } from "@canaveda/validation";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { getAuthorizedSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export type ReturnActionResult = { ok: true } | { ok: false; error: string };

function actionError(error: unknown): ReturnActionResult {
  if (
    error instanceof Error &&
    (error.message === "Sign in to continue." ||
      error.message.startsWith("You do not have permission"))
  ) {
    return { ok: false, error: error.message };
  }

  return { ok: false, error: "The return could not be updated. Try again." };
}

export async function updateReturnStatus(input: unknown): Promise<ReturnActionResult> {
  try {
    const session = await getAuthorizedSession("orders:update");
    const parsed = returnStatusUpdateSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: "Choose a valid return status." };
    }

    const db = getDb();
    const [record] = await db
      .select()
      .from(returns)
      .where(eq(returns.id, parsed.data.returnId))
      .limit(1);

    if (!record) {
      return { ok: false, error: "This return does not exist." };
    }

    const status = parsed.data.status;

    if (record.status === "refunded" || record.status === "cancelled") {
      return { ok: false, error: "This return is closed." };
    }

    if (status === "approved" && record.status !== "requested") {
      return { ok: false, error: "Only a requested return can be approved." };
    }

    if (status === "received" && record.status !== "approved") {
      return { ok: false, error: "Approve the return before you receive it." };
    }

    if (status === "refunded" && record.status !== "received") {
      return { ok: false, error: "Receive the return before you record the refund." };
    }

    const now = new Date();

    if (status === "received") {
      const items = await db
        .select({
          id: returnItems.id,
          quantity: returnItems.quantity,
          variantId: orderItems.variantId,
        })
        .from(returnItems)
        .innerJoin(orderItems, eq(orderItems.id, returnItems.orderItemId))
        .where(eq(returnItems.returnId, record.id));

      for (const item of items) {
        await db.update(returnItems).set({ restock: true }).where(eq(returnItems.id, item.id));

        if (!item.variantId) continue;

        const [stock] = await db
          .select({ quantity: inventory.quantity })
          .from(inventory)
          .where(eq(inventory.variantId, item.variantId))
          .limit(1);

        if (!stock) continue;

        await db
          .update(inventory)
          .set({ quantity: stock.quantity + item.quantity, updatedAt: now })
          .where(eq(inventory.variantId, item.variantId));

        await db.insert(inventoryMovements).values({
          variantId: item.variantId,
          orderId: record.orderId,
          actorId: session.user.id,
          delta: item.quantity,
          reason: "return_received",
          note: "Return received and restocked.",
        });
      }
    }

    await db
      .update(returns)
      .set({
        status,
        resolvedAt:
          status === "refunded" || status === "rejected" || status === "cancelled"
            ? now
            : record.resolvedAt,
        updatedAt: now,
      })
      .where(eq(returns.id, record.id));

    await db.insert(auditLogs).values({
      actorId: session.user.id,
      action: "return.status",
      entityType: "return",
      entityId: record.id,
      metadata: { from: record.status, to: status },
    });

    revalidatePath("/admin/returns");
    revalidatePath("/admin/orders");
    revalidatePath("/account/orders");

    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}
