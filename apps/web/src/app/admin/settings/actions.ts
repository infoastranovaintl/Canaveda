"use server";

import { auditLogs, orders, storeSettings } from "@canaveda/database";
import { storeSettingsSchema } from "@canaveda/validation";
import { revalidatePath } from "next/cache";

import { getAuthorizedSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getStoreSettings, parseShippingMinor, STORE_SETTINGS_KEY } from "@/lib/store-settings";

export type SettingsActionResult = { ok: true } | { ok: false; error: string };

function actionError(error: unknown): SettingsActionResult {
  if (
    error instanceof Error &&
    (error.message === "Sign in to continue." ||
      error.message.startsWith("You do not have permission"))
  ) {
    return { ok: false, error: error.message };
  }

  return { ok: false, error: "The settings could not be saved. Try again." };
}

export async function saveStoreSettings(input: unknown): Promise<SettingsActionResult> {
  try {
    const session = await getAuthorizedSession("settings:update");
    const parsed = storeSettingsSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Check the settings and try again.",
      };
    }

    const shippingFlatMinor = parseShippingMinor(parsed.data.shippingFlat, parsed.data.currency);

    if (shippingFlatMinor === null) {
      return { ok: false, error: "Enter a valid shipping amount." };
    }

    const taxRateBasisPoints = Math.round(Number(parsed.data.taxRatePercent) * 100);
    const previous = await getStoreSettings();

    if (previous.currency !== "" && previous.currency !== parsed.data.currency) {
      const [existingOrder] = await getDb().select({ id: orders.id }).from(orders).limit(1);

      if (existingOrder) {
        return {
          ok: false,
          error: "The currency cannot change after the first order exists.",
        };
      }
    }

    const now = new Date();

    await getDb()
      .insert(storeSettings)
      .values({
        key: STORE_SETTINGS_KEY,
        value: {
          currency: parsed.data.currency,
          checkoutEnabled: parsed.data.checkoutEnabled,
          codEnabled: parsed.data.codEnabled,
          shippingFlatMinor,
          taxRateBasisPoints,
          supportEmail: parsed.data.supportEmail,
        },
        updatedById: session.user.id,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: storeSettings.key,
        set: {
          value: {
            currency: parsed.data.currency,
            checkoutEnabled: parsed.data.checkoutEnabled,
            codEnabled: parsed.data.codEnabled,
            shippingFlatMinor,
            taxRateBasisPoints,
            supportEmail: parsed.data.supportEmail,
          },
          updatedById: session.user.id,
          updatedAt: now,
        },
      });

    await getDb()
      .insert(auditLogs)
      .values({
        actorId: session.user.id,
        action: "settings.update",
        entityType: "store_settings",
        entityId: STORE_SETTINGS_KEY,
        metadata: {
          currency: parsed.data.currency,
          checkoutEnabled: parsed.data.checkoutEnabled,
          codEnabled: parsed.data.codEnabled,
        },
      });

    revalidatePath("/admin/settings");
    revalidatePath("/");

    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}
