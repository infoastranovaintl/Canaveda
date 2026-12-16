import "server-only";

import {
  fulfillments,
  orderItems,
  orders,
  payments,
  returnItems,
  returns,
  users,
  type AddressSnapshot,
} from "@canaveda/database";
import { and, asc, desc, eq, ilike, inArray, or } from "drizzle-orm";

import { getDb } from "@/lib/db";

export interface AdminOrderListItem {
  id: string;
  orderNumber: string;
  email: string;
  customerName: string | null;
  status: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  totalMinor: number;
  currency: string;
  placedAt: string;
  itemCount: number;
  returnStatus: string | null;
}

export interface AdminOrderDetail extends AdminOrderListItem {
  internalNote: string | null;
  customerNote: string | null;
  subtotalMinor: number;
  shippingMinor: number;
  taxMinor: number;
  discountMinor: number;
  shippingAddress: AddressSnapshot;
  items: {
    id: string;
    variantId: string | null;
    productName: string;
    variantTitle: string;
    sku: string;
    unitPriceMinor: number;
    quantity: number;
    totalMinor: number;
    returnedQuantity: number;
  }[];
  payment: { provider: string; status: string; amountMinor: number } | null;
  fulfillment: {
    carrier: string | null;
    trackingNumber: string | null;
    trackingUrl: string | null;
    status: string;
  } | null;
  returns: AdminReturn[];
}

export interface AdminReturn {
  id: string;
  orderNumber: string;
  email: string;
  status: string;
  reason: string;
  requestedAt: string;
  items: {
    id: string;
    orderItemId: string;
    productName: string;
    quantity: number;
    restock: boolean;
    refundAmountMinor: number;
  }[];
}

export async function getAdminOrders(query?: string): Promise<AdminOrderListItem[]> {
  const pattern = query?.trim() ? `%${query.trim()}%` : null;
  const rows = await getDb()
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      email: orders.email,
      customerName: users.name,
      status: orders.status,
      paymentStatus: orders.paymentStatus,
      fulfillmentStatus: orders.fulfillmentStatus,
      totalMinor: orders.totalMinor,
      currency: orders.currency,
      placedAt: orders.placedAt,
    })
    .from(orders)
    .leftJoin(users, eq(users.id, orders.userId))
    .where(
      pattern ? or(ilike(orders.orderNumber, pattern), ilike(orders.email, pattern)) : undefined,
    )
    .orderBy(desc(orders.placedAt))
    .limit(100);

  if (rows.length === 0) {
    return [];
  }

  const ids = rows.map((row) => row.id);
  const [itemRows, returnRows] = await Promise.all([
    getDb()
      .select({ orderId: orderItems.orderId, quantity: orderItems.quantity })
      .from(orderItems)
      .where(inArray(orderItems.orderId, ids)),
    getDb()
      .select({ orderId: returns.orderId, status: returns.status })
      .from(returns)
      .where(inArray(returns.orderId, ids))
      .orderBy(desc(returns.requestedAt)),
  ]);

  return rows.map((row) => ({
    ...row,
    placedAt: row.placedAt.toISOString(),
    itemCount: itemRows
      .filter((item) => item.orderId === row.id)
      .reduce((total, item) => total + item.quantity, 0),
    returnStatus: returnRows.find((item) => item.orderId === row.id)?.status ?? null,
  }));
}

export async function getAdminOrder(orderNumber: string): Promise<AdminOrderDetail | null> {
  const [row] = await getDb()
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      email: orders.email,
      customerName: users.name,
      status: orders.status,
      paymentStatus: orders.paymentStatus,
      fulfillmentStatus: orders.fulfillmentStatus,
      totalMinor: orders.totalMinor,
      subtotalMinor: orders.subtotalMinor,
      shippingMinor: orders.shippingMinor,
      taxMinor: orders.taxMinor,
      discountMinor: orders.discountMinor,
      currency: orders.currency,
      placedAt: orders.placedAt,
      internalNote: orders.internalNote,
      customerNote: orders.customerNote,
      shippingAddress: orders.shippingAddress,
    })
    .from(orders)
    .leftJoin(users, eq(users.id, orders.userId))
    .where(eq(orders.orderNumber, orderNumber))
    .limit(1);

  if (!row) {
    return null;
  }

  const [itemRows, paymentRows, fulfillmentRows, allReturns] = await Promise.all([
    getDb()
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, row.id))
      .orderBy(asc(orderItems.createdAt)),
    getDb()
      .select({
        provider: payments.provider,
        status: payments.status,
        amountMinor: payments.amountMinor,
      })
      .from(payments)
      .where(eq(payments.orderId, row.id))
      .orderBy(desc(payments.createdAt)),
    getDb()
      .select()
      .from(fulfillments)
      .where(eq(fulfillments.orderId, row.id))
      .orderBy(desc(fulfillments.createdAt)),
    getDb()
      .select()
      .from(returns)
      .where(eq(returns.orderId, row.id))
      .orderBy(desc(returns.requestedAt)),
  ]);

  const returnIds = allReturns.map((item) => item.id);
  const returnItemRows =
    returnIds.length === 0
      ? []
      : await getDb()
          .select({
            id: returnItems.id,
            returnId: returnItems.returnId,
            orderItemId: returnItems.orderItemId,
            quantity: returnItems.quantity,
            restock: returnItems.restock,
            refundAmountMinor: returnItems.refundAmountMinor,
            productName: orderItems.productName,
          })
          .from(returnItems)
          .innerJoin(orderItems, eq(orderItems.id, returnItems.orderItemId))
          .where(inArray(returnItems.returnId, returnIds));

  const returnedByItem = new Map<string, number>();

  for (const item of returnItemRows) {
    if (allReturns.some((entry) => entry.id === item.returnId && entry.status !== "rejected")) {
      returnedByItem.set(
        item.orderItemId,
        (returnedByItem.get(item.orderItemId) ?? 0) + item.quantity,
      );
    }
  }

  return {
    ...row,
    placedAt: row.placedAt.toISOString(),
    itemCount: itemRows.reduce((total, item) => total + item.quantity, 0),
    returnStatus: allReturns[0]?.status ?? null,
    items: itemRows.map((item) => ({
      id: item.id,
      variantId: item.variantId,
      productName: item.productName,
      variantTitle: item.variantTitle,
      sku: item.sku,
      unitPriceMinor: item.unitPriceMinor,
      quantity: item.quantity,
      totalMinor: item.totalMinor,
      returnedQuantity: returnedByItem.get(item.id) ?? 0,
    })),
    payment: paymentRows[0] ?? null,
    fulfillment: fulfillmentRows[0]
      ? {
          carrier: fulfillmentRows[0].carrier,
          trackingNumber: fulfillmentRows[0].trackingNumber,
          trackingUrl: fulfillmentRows[0].trackingUrl,
          status: fulfillmentRows[0].status,
        }
      : null,
    returns: allReturns.map((entry) => ({
      id: entry.id,
      orderNumber: row.orderNumber,
      email: row.email,
      status: entry.status,
      reason: entry.reason,
      requestedAt: entry.requestedAt.toISOString(),
      items: returnItemRows
        .filter((item) => item.returnId === entry.id)
        .map((item) => ({
          id: item.id,
          orderItemId: item.orderItemId,
          productName: item.productName,
          quantity: item.quantity,
          restock: item.restock,
          refundAmountMinor: item.refundAmountMinor,
        })),
    })),
  };
}

export async function getAdminReturns(): Promise<AdminReturn[]> {
  const rows = await getDb()
    .select({
      id: returns.id,
      orderNumber: orders.orderNumber,
      email: orders.email,
      status: returns.status,
      reason: returns.reason,
      requestedAt: returns.requestedAt,
    })
    .from(returns)
    .innerJoin(orders, eq(orders.id, returns.orderId))
    .orderBy(desc(returns.requestedAt));

  if (rows.length === 0) {
    return [];
  }

  const itemRows = await getDb()
    .select({
      id: returnItems.id,
      returnId: returnItems.returnId,
      orderItemId: returnItems.orderItemId,
      quantity: returnItems.quantity,
      restock: returnItems.restock,
      refundAmountMinor: returnItems.refundAmountMinor,
      productName: orderItems.productName,
    })
    .from(returnItems)
    .innerJoin(orderItems, eq(orderItems.id, returnItems.orderItemId))
    .where(
      inArray(
        returnItems.returnId,
        rows.map((row) => row.id),
      ),
    );

  return rows.map((row) => ({
    ...row,
    requestedAt: row.requestedAt.toISOString(),
    items: itemRows
      .filter((item) => item.returnId === row.id)
      .map((item) => ({
        id: item.id,
        orderItemId: item.orderItemId,
        productName: item.productName,
        quantity: item.quantity,
        restock: item.restock,
        refundAmountMinor: item.refundAmountMinor,
      })),
  }));
}

export async function getOrderIdForUser(orderNumber: string, userId: string) {
  const [row] = await getDb()
    .select({ id: orders.id, fulfillmentStatus: orders.fulfillmentStatus })
    .from(orders)
    .where(and(eq(orders.orderNumber, orderNumber), eq(orders.userId, userId)))
    .limit(1);

  return row ?? null;
}
