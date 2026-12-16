"use server";

import { productReviews } from "@canaveda/database";
import { revalidatePath } from "next/cache";

import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export type ReviewActionResult =
  { ok: true } | { ok: false; error: string; code?: "AUTH_REQUIRED" };

export async function submitProductReview(input: {
  productId: string;
  productSlug: string;
  rating: number;
  title?: string;
  body?: string;
}): Promise<ReviewActionResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Sign in to leave a review.", code: "AUTH_REQUIRED" };
  }

  const rating = Math.round(Number(input.rating));
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: "Choose a rating from 1 to 5." };
  }

  const title = (input.title ?? "").trim().slice(0, 120);
  const body = (input.body ?? "").trim().slice(0, 2000);
  if (!body && !title) {
    return { ok: false, error: "Please add a short review." };
  }

  try {
    await getDb()
      .insert(productReviews)
      .values({
        productId: input.productId,
        userId: session.user.id,
        rating,
        title,
        body,
      })
      .onConflictDoUpdate({
        target: [productReviews.productId, productReviews.userId],
        set: {
          rating,
          title,
          body,
          updatedAt: new Date(),
        },
      });

    revalidatePath(`/shop/${input.productSlug}`);
    return { ok: true };
  } catch {
    return { ok: false, error: "Review could not be saved. Try again." };
  }
}
