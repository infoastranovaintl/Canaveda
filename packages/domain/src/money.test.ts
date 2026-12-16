import { describe, expect, it } from "vitest";

import {
  addMoney,
  formatMoney,
  formatMoneyInput,
  getCurrencyExponent,
  money,
  multiplyMoney,
  parseMoneyToMinor,
  subtractMoney,
  sumMoney,
} from "./money";

describe("money", () => {
  it("adds amounts in the same currency", () => {
    expect(addMoney(money(1999, "NPR"), money(250, "NPR"))).toEqual(money(2249, "NPR"));
  });

  it("rejects mixed currencies", () => {
    expect(() => addMoney(money(1999, "NPR"), money(1000, "USD"))).toThrow(/NPR and USD/);
  });

  it("rejects fractional minor units", () => {
    expect(() => money(19.99, "USD")).toThrow(/safe integer/);
  });

  it("multiplies by a whole quantity", () => {
    expect(multiplyMoney(money(1250, "USD"), 3)).toEqual(money(3750, "USD"));
  });

  it("rejects negative quantities", () => {
    expect(() => multiplyMoney(money(1250, "USD"), -1)).toThrow(/non-negative/);
  });

  it("subtracts amounts in the same currency", () => {
    expect(subtractMoney(money(5000, "EUR"), money(1250, "EUR"))).toEqual(money(3750, "EUR"));
  });

  it("sums a list and returns zero for an empty list", () => {
    expect(sumMoney([], "NPR")).toEqual(money(0, "NPR"));
    expect(sumMoney([money(100, "NPR"), money(250, "NPR")], "NPR")).toEqual(money(350, "NPR"));
  });

  it("knows currencies without minor units", () => {
    expect(getCurrencyExponent("JPY")).toBe(0);
    expect(getCurrencyExponent("NPR")).toBe(2);
  });

  it("formats minor units for display", () => {
    expect(formatMoney(money(1999, "USD"))).toBe("$19.99");
    expect(formatMoney(money(500, "JPY"), "ja-JP")).toContain("500");
  });

  it("rejects malformed currency codes", () => {
    expect(() => money(100, "rupee")).toThrow(/ISO 4217/);
  });

  it("parses administrator price input into minor units", () => {
    expect(parseMoneyToMinor("1,250.50", "NPR")).toBe(125050);
    expect(parseMoneyToMinor("500", "JPY")).toBe(500);
    expect(parseMoneyToMinor("1.250", "KWD")).toBe(1250);
  });

  it("rejects too many decimals or malformed price input", () => {
    expect(parseMoneyToMinor("10.999", "USD")).toBeNull();
    expect(parseMoneyToMinor("ten", "USD")).toBeNull();
    expect(parseMoneyToMinor("-1", "USD")).toBeNull();
  });

  it("formats a minor amount for an editable input", () => {
    expect(formatMoneyInput(125050, "NPR")).toBe("1250.50");
    expect(formatMoneyInput(500, "JPY")).toBe("500");
  });
});
