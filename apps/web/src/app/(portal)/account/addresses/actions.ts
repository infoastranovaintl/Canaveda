"use server";

import { addresses } from "@canaveda/database";
import { addressIdSchema, addressInputSchema } from "@canaveda/validation";
import { and, asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export type AddressActionResult = { ok: true } | { ok: false; error: string };

function addressError(error: unknown): AddressActionResult {
  if (error instanceof Error && error.message === "Sign in to continue.") {
    return { ok: false, error: error.message };
  }

  return { ok: false, error: "The address could not be saved. Try again." };
}

async function currentUserId() {
  const session = await getSession();

  if (!session) {
    throw new Error("Sign in to continue.");
  }

  return session.user.id;
}

export async function saveAddress(input: unknown): Promise<AddressActionResult> {
  try {
    const userId = await currentUserId();
    const parsed = addressInputSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Check the address and try again.",
      };
    }

    const db = getDb();
    const existing = await db
      .select({ id: addresses.id })
      .from(addresses)
      .where(eq(addresses.userId, userId));
    const isFirst = existing.length === 0;
    const defaultShipping = parsed.data.isDefaultShipping || isFirst;
    const defaultBilling = parsed.data.isDefaultBilling;

    if (parsed.data.id) {
      const owned = existing.some((address) => address.id === parsed.data.id);

      if (!owned) {
        return { ok: false, error: "This address does not exist." };
      }
    }

    if (defaultShipping) {
      await db
        .update(addresses)
        .set({ isDefaultShipping: false })
        .where(eq(addresses.userId, userId));
    }

    if (defaultBilling) {
      await db
        .update(addresses)
        .set({ isDefaultBilling: false })
        .where(eq(addresses.userId, userId));
    }

    const values = {
      label: parsed.data.label,
      fullName: parsed.data.fullName,
      company: parsed.data.company || null,
      line1: parsed.data.line1,
      line2: parsed.data.line2 || null,
      city: parsed.data.city,
      region: parsed.data.region || null,
      postalCode: parsed.data.postalCode,
      countryCode: parsed.data.countryCode,
      phone: parsed.data.phone || null,
      isDefaultShipping: defaultShipping,
      isDefaultBilling: defaultBilling,
      updatedAt: new Date(),
    };

    if (parsed.data.id) {
      const [updated] = await db
        .update(addresses)
        .set(values)
        .where(and(eq(addresses.id, parsed.data.id), eq(addresses.userId, userId)))
        .returning({ id: addresses.id });

      if (!updated) {
        return { ok: false, error: "This address does not exist." };
      }
    } else {
      await db.insert(addresses).values({ ...values, userId });
    }

    revalidatePath("/account/addresses");
    revalidatePath("/checkout");

    return { ok: true };
  } catch (error) {
    return addressError(error);
  }
}

export async function deleteAddress(input: unknown): Promise<AddressActionResult> {
  try {
    const userId = await currentUserId();
    const parsed = addressIdSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: "Choose a valid address." };
    }

    const db = getDb();
    const [deleted] = await db
      .delete(addresses)
      .where(and(eq(addresses.id, parsed.data), eq(addresses.userId, userId)))
      .returning({ id: addresses.id });

    if (!deleted) {
      return { ok: false, error: "This address does not exist." };
    }

    const remaining = await db
      .select()
      .from(addresses)
      .where(eq(addresses.userId, userId))
      .orderBy(asc(addresses.createdAt));

    if (remaining.length > 0) {
      if (!remaining.some((address) => address.isDefaultShipping)) {
        await db
          .update(addresses)
          .set({ isDefaultShipping: true })
          .where(eq(addresses.id, remaining[0]!.id));
      }

      if (!remaining.some((address) => address.isDefaultBilling)) {
        await db
          .update(addresses)
          .set({ isDefaultBilling: true })
          .where(eq(addresses.id, remaining[0]!.id));
      }
    }

    revalidatePath("/account/addresses");
    revalidatePath("/checkout");

    return { ok: true };
  } catch (error) {
    return addressError(error);
  }
}
