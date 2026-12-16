import { describe, expect, it } from "vitest";

import { calculateOrderTotals } from "./order-totals";

describe("order totals", () => {
  it("adds shipping and tax in minor units", () => {
    expect(
      calculateOrderTotals({
        subtotalMinor: 100_000,
        shippingMinor: 5_000,
        taxRateBasisPoints: 1300,
      }),
    ).toEqual({
      subtotalMinor: 100_000,
      shippingMinor: 5_000,
      taxMinor: 13_000,
      totalMinor: 118_000,
    });
  });

  it("rounds tax to the nearest minor unit", () => {
    expect(
      calculateOrderTotals({
        subtotalMinor: 999,
        shippingMinor: 0,
        taxRateBasisPoints: 1250,
      }).taxMinor,
    ).toBe(125);
  });

  it("handles a zero tax rate", () => {
    expect(
      calculateOrderTotals({
        subtotalMinor: 2_500,
        shippingMinor: 500,
        taxRateBasisPoints: 0,
      }).totalMinor,
    ).toBe(3_000);
  });

  it("rejects negative and fractional inputs", () => {
    expect(() =>
      calculateOrderTotals({
        subtotalMinor: -1,
        shippingMinor: 0,
        taxRateBasisPoints: 0,
      }),
    ).toThrow(/Subtotal/);
    expect(() =>
      calculateOrderTotals({
        subtotalMinor: 100,
        shippingMinor: 0,
        taxRateBasisPoints: 12.5,
      }),
    ).toThrow(/basis points/);
  });
});
