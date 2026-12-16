import "server-only";

import {
  fulfillments,
  orderItems,
  orders,
  payments,
  returnItems,
  returns,
  type AddressSnapshot,
} from "@canaveda/database";
import { and, asc, desc, eq, inArray } from "drizzle-orm";

import { getDb } from "@/lib/db";

export interface OrderListItem {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  totalMinor: number;
  currency: string;
  placedAt: string;
  itemCount: number;
}

export interface UserReturnItem {
  id: string;
  orderNumber: string;
  status: string;
  reason: string;
  requestedAt: string;
  resolvedAt: string | null;
  items: { productName: string; quantity: number }[];
}

export interface OrderDetail extends OrderListItem {
  email: string;
  subtotalMinor: number;
  shippingMinor: number;
  taxMinor: number;
  discountMinor: number;
  shippingAddress: AddressSnapshot;
  customerNote: string | null;
  items: {
    id: string;
    productName: string;
    variantTitle: string;
    sku: string;
    unitPriceMinor: number;
    quantity: number;
    totalMinor: number;
  }[];
  payment: { provider: string; status: string } | null;
  fulfillment: {
    carrier: string | null;
    trackingNumber: string | null;
    trackingUrl: string | null;
    status: string;
  } | null;
  returns: {
    id: string;
    status: string;
    reason: string;
    requestedAt: string;
    items: { productName: string; quantity: number }[];
  }[];
}

export async function getOrdersForUser(userId: string): Promise<OrderListItem[]> {
  const rows = await getDb()
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
      paymentStatus: orders.paymentStatus,
      fulfillmentStatus: orders.fulfillmentStatus,
      totalMinor: orders.totalMinor,
      currency: orders.currency,
      placedAt: orders.placedAt,
    })
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.placedAt));

  if (rows.length === 0) {
    return [];
  }

  const items = await getDb()
    .select({ orderId: orderItems.orderId, quantity: orderItems.quantity })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(eq(orders.userId, userId));

  return rows.map((row) => ({
    ...row,
    placedAt: row.placedAt.toISOString(),
    itemCount: items
      .filter((item) => item.orderId === row.id)
      .reduce((total, item) => total + item.quantity, 0),
  }));
}

export async function getReturnsForUser(userId: string): Promise<UserReturnItem[]> {
  const rows = await getDb()
    .select({
      id: returns.id,
      orderNumber: orders.orderNumber,
      status: returns.status,
      reason: returns.reason,
      requestedAt: returns.requestedAt,
      resolvedAt: returns.resolvedAt,
    })
    .from(returns)
    .innerJoin(orders, eq(orders.id, returns.orderId))
    .where(eq(orders.userId, userId))
    .orderBy(desc(returns.requestedAt));

  if (rows.length === 0) {
    return [];
  }

  const itemRows = await getDb()
    .select({
      returnId: returnItems.returnId,
      quantity: returnItems.quantity,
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
    id: row.id,
    orderNumber: row.orderNumber,
    status: row.status,
    reason: row.reason,
    requestedAt: row.requestedAt.toISOString(),
    resolvedAt: row.resolvedAt?.toISOString() ?? null,
    items: itemRows
      .filter((item) => item.returnId === row.id)
      .map((item) => ({ productName: item.productName, quantity: item.quantity })),
  }));
}

export async function getOrderForUser(
  userId: string,
  orderNumber: string,
): Promise<OrderDetail | null> {
  const [row] = await getDb()
    .select()
    .from(orders)
    .where(and(eq(orders.orderNumber, orderNumber), eq(orders.userId, userId)))
    .limit(1);

  if (!row) {
    return null;
  }

  const [items, paymentRows, fulfillmentRows, returnRows] = await Promise.all([
    getDb()
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, row.id))
      .orderBy(asc(orderItems.createdAt)),
    getDb()
      .select({ provider: payments.provider, status: payments.status })
      .from(payments)
      .where(eq(payments.orderId, row.id))
      .limit(1),
    getDb()
      .select({
        carrier: fulfillments.carrier,
        trackingNumber: fulfillments.trackingNumber,
        trackingUrl: fulfillments.trackingUrl,
        status: fulfillments.status,
      })
      .from(fulfillments)
      .where(eq(fulfillments.orderId, row.id))
      .orderBy(desc(fulfillments.createdAt))
      .limit(1),
    getDb()
      .select({
        id: returns.id,
        status: returns.status,
        reason: returns.reason,
        requestedAt: returns.requestedAt,
      })
      .from(returns)
      .where(eq(returns.orderId, row.id))
      .orderBy(desc(returns.requestedAt)),
  ]);
  const payment = paymentRows[0] ?? null;
  const fulfillment = fulfillmentRows[0] ?? null;
  const returnIds = returnRows.map((entry) => entry.id);
  const returnItemRows =
    returnIds.length === 0
      ? []
      : await getDb()
          .select({
            returnId: returnItems.returnId,
            quantity: returnItems.quantity,
            productName: orderItems.productName,
          })
          .from(returnItems)
          .innerJoin(orderItems, eq(orderItems.id, returnItems.orderItemId))
          .where(inArray(returnItems.returnId, returnIds));

  return {
    id: row.id,
    orderNumber: row.orderNumber,
    status: row.status,
    paymentStatus: row.paymentStatus,
    fulfillmentStatus: row.fulfillmentStatus,
    totalMinor: row.totalMinor,
    subtotalMinor: row.subtotalMinor,
    shippingMinor: row.shippingMinor,
    taxMinor: row.taxMinor,
    discountMinor: row.discountMinor,
    currency: row.currency,
    placedAt: row.placedAt.toISOString(),
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    email: row.email,
    shippingAddress: row.shippingAddress,
    customerNote: row.customerNote,
    items: items.map((item) => ({
      id: item.id,
      productName: item.productName,
      variantTitle: item.variantTitle,
      sku: item.sku,
      unitPriceMinor: item.unitPriceMinor,
      quantity: item.quantity,
      totalMinor: item.totalMinor,
    })),
    payment,
    fulfillment,
    returns: returnRows.map((entry) => ({
      id: entry.id,
      status: entry.status,
      reason: entry.reason,
      requestedAt: entry.requestedAt.toISOString(),
      items: returnItemRows
        .filter((item) => item.returnId === entry.id)
        .map((item) => ({ productName: item.productName, quantity: item.quantity })),
    })),
  };
}
