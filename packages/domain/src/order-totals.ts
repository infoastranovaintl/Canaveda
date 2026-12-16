export interface OrderTotals {
  readonly subtotalMinor: number;
  readonly shippingMinor: number;
  readonly taxMinor: number;
  readonly totalMinor: number;
}

export interface OrderTotalsInput {
  readonly subtotalMinor: number;
  readonly shippingMinor: number;
  readonly taxRateBasisPoints: number;
}

function assertMinor(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${label} must be a non-negative safe integer.`);
  }
}

/**
 * Tax is added to the subtotal. The rate is expressed in basis points so no
 * floating point value enters an order total. Rounding is half up.
 */
export function calculateOrderTotals(input: OrderTotalsInput): OrderTotals {
  assertMinor(input.subtotalMinor, "Subtotal");
  assertMinor(input.shippingMinor, "Shipping");

  if (
    !Number.isInteger(input.taxRateBasisPoints) ||
    input.taxRateBasisPoints < 0 ||
    input.taxRateBasisPoints > 10_000
  ) {
    throw new RangeError("Tax rate must be an integer from 0 to 10000 basis points.");
  }

  const taxMinor = Math.round((input.subtotalMinor * input.taxRateBasisPoints) / 10_000);

  return {
    subtotalMinor: input.subtotalMinor,
    shippingMinor: input.shippingMinor,
    taxMinor,
    totalMinor: input.subtotalMinor + input.shippingMinor + taxMinor,
  };
}
