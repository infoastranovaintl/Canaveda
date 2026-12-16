/**
 * Money is represented in integer minor units plus an ISO 4217 currency code.
 * Floating point arithmetic is never used for totals, tax, discounts or shipping.
 */
export interface Money {
  readonly amount: number;
  readonly currency: string;
}

const ISO_4217_PATTERN = /^[A-Z]{3}$/;

const CURRENCY_EXPONENTS: Readonly<Record<string, number>> = {
  NPR: 2,
  INR: 2,
  USD: 2,
  EUR: 2,
  GBP: 2,
  AUD: 2,
  CAD: 2,
  CNY: 2,
  AED: 2,
  SGD: 2,
  CHF: 2,
  NZD: 2,
  JPY: 0,
  KRW: 0,
  BHD: 3,
  KWD: 3,
  OMR: 3,
  JOD: 3,
  TND: 3,
};

function assertSafeInteger(value: number, label: string): void {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${label} must be a safe integer expressed in minor units.`);
  }
}

function assertSameCurrency(left: Money, right: Money): void {
  if (left.currency !== right.currency) {
    throw new Error(`Cannot combine ${left.currency} and ${right.currency}.`);
  }
}

export function getCurrencyExponent(currency: string): number {
  if (!ISO_4217_PATTERN.test(currency)) {
    throw new Error(`Invalid ISO 4217 currency code: ${currency}`);
  }

  return CURRENCY_EXPONENTS[currency] ?? 2;
}

export function money(amount: number, currency: string): Money {
  assertSafeInteger(amount, "Amount");

  if (!ISO_4217_PATTERN.test(currency)) {
    throw new Error(`Invalid ISO 4217 currency code: ${currency}`);
  }

  return Object.freeze({ amount, currency });
}

export function addMoney(left: Money, right: Money): Money {
  assertSameCurrency(left, right);
  return money(left.amount + right.amount, left.currency);
}

export function subtractMoney(left: Money, right: Money): Money {
  assertSameCurrency(left, right);
  return money(left.amount - right.amount, left.currency);
}

export function multiplyMoney(value: Money, quantity: number): Money {
  if (!Number.isSafeInteger(quantity) || quantity < 0) {
    throw new RangeError("Quantity must be a non-negative safe integer.");
  }

  return money(value.amount * quantity, value.currency);
}

export function sumMoney(values: readonly Money[], currency: string): Money {
  return values.reduce((total, value) => addMoney(total, value), money(0, currency));
}

/**
 * Formatting is the only place minor units are converted for display. The conversion
 * must never feed back into order calculations.
 */
export function formatMoney(value: Money, locale = "en-US"): string {
  const exponent = getCurrencyExponent(value.currency);

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: value.currency,
    minimumFractionDigits: exponent,
    maximumFractionDigits: exponent,
  }).format(value.amount / 10 ** exponent);
}

/**
 * Converts an administrator's major-unit input to integer minor units. Returns null
 * for malformed values instead of silently rounding a mistyped price.
 */
export function parseMoneyToMinor(input: string, currency: string): number | null {
  const exponent = getCurrencyExponent(currency);
  const normalized = input.trim().replaceAll(",", "");

  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }

  const [whole, fraction = ""] = normalized.split(".");

  if (fraction.length > exponent) {
    return null;
  }

  const amount = Number(`${whole}${fraction.padEnd(exponent, "0")}`);

  return Number.isSafeInteger(amount) ? amount : null;
}

/** Prefills a price input without using currency symbols or grouping separators. */
export function formatMoneyInput(amount: number, currency: string): string {
  assertSafeInteger(amount, "Amount");
  const exponent = getCurrencyExponent(currency);

  return (amount / 10 ** exponent).toFixed(exponent);
}
