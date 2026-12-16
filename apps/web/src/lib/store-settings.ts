import "server-only";

import { formatMoneyInput, getCurrencyExponent, parseMoneyToMinor } from "@canaveda/domain";
import { storeSettings } from "@canaveda/database";
import { eq } from "drizzle-orm";

import { getDb } from "@/lib/db";

export const STORE_SETTINGS_KEY = "store";

export interface StoreSettings {
  readonly currency: string;
  readonly checkoutEnabled: boolean;
  readonly codEnabled: boolean;
  readonly shippingFlatMinor: number;
  readonly taxRateBasisPoints: number;
  readonly supportEmail: string;
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  currency: "",
  checkoutEnabled: false,
  codEnabled: false,
  shippingFlatMinor: 0,
  taxRateBasisPoints: 0,
  supportEmail: "",
};

function nonNegativeInteger(value: unknown): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function parseStoredStoreSettings(value: unknown): StoreSettings {
  if (!value || typeof value !== "object") {
    return DEFAULT_STORE_SETTINGS;
  }

  const record = value as Record<string, unknown>;
  const currency = stringValue(record.currency).toUpperCase();

  return {
    currency: /^[A-Z]{3}$/.test(currency) ? currency : "",
    checkoutEnabled: record.checkoutEnabled === true,
    codEnabled: record.codEnabled === true,
    shippingFlatMinor: nonNegativeInteger(record.shippingFlatMinor),
    taxRateBasisPoints: Math.min(10_000, nonNegativeInteger(record.taxRateBasisPoints)),
    supportEmail: stringValue(record.supportEmail),
  };
}

export async function getStoreSettings(): Promise<StoreSettings> {
  const [row] = await getDb()
    .select({ value: storeSettings.value })
    .from(storeSettings)
    .where(eq(storeSettings.key, STORE_SETTINGS_KEY))
    .limit(1);

  return parseStoredStoreSettings(row?.value);
}

export interface StoreSettingsFormValues {
  readonly currency: string;
  readonly checkoutEnabled: boolean;
  readonly codEnabled: boolean;
  readonly shippingFlat: string;
  readonly taxRatePercent: string;
  readonly supportEmail: string;
}

export function toFormValues(settings: StoreSettings): StoreSettingsFormValues {
  const currency = settings.currency;

  return {
    currency,
    checkoutEnabled: settings.checkoutEnabled,
    codEnabled: settings.codEnabled,
    shippingFlat: currency === "" ? "0" : formatMoneyInput(settings.shippingFlatMinor, currency),
    taxRatePercent: (settings.taxRateBasisPoints / 100).toFixed(
      settings.taxRateBasisPoints % 100 === 0 ? 0 : 2,
    ),
    supportEmail: settings.supportEmail,
  };
}

export function settingsAreReady(settings: StoreSettings): boolean {
  return settings.checkoutEnabled && settings.codEnabled && /^[A-Z]{3}$/.test(settings.currency);
}

export function parseShippingMinor(input: string, currency: string): number | null {
  if (currency === "") {
    return 0;
  }

  try {
    getCurrencyExponent(currency);
  } catch {
    return null;
  }

  return parseMoneyToMinor(input || "0", currency);
}
