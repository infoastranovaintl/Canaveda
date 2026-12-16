import { describe, expect, it } from "vitest";

import { darkColors } from "./dark";
import { lightColors } from "./light";
import { radius } from "./radius";
import { semanticColorTokens } from "./colors";

describe("theme tokens", () => {
  it("defines every semantic colour in both modes", () => {
    expect(Object.keys(lightColors).sort()).toEqual([...semanticColorTokens].sort());
    expect(Object.keys(darkColors).sort()).toEqual([...semanticColorTokens].sort());
  });

  it("uses valid hexadecimal colours", () => {
    for (const value of [...Object.values(lightColors), ...Object.values(darkColors)]) {
      expect(value).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it("keeps the radius scale ordered", () => {
    expect(Number.parseFloat(radius.sm)).toBeGreaterThan(Number.parseFloat(radius.xs));
    expect(Number.parseFloat(radius.md)).toBeGreaterThan(Number.parseFloat(radius.sm));
    expect(Number.parseFloat(radius.lg)).toBeGreaterThan(Number.parseFloat(radius.md));
  });
});
