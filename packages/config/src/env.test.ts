import { describe, expect, it } from "vitest";

import { assertProductionEnv, parseServerEnv } from "./env";

const validProductionEnv = {
  NODE_ENV: "production",
  NEXT_PUBLIC_APP_URL: "https://canaveda.example",
  DATABASE_URL: "postgresql://user:password@host.example/canaveda",
  DATABASE_URL_UNPOOLED: "postgresql://user:password@host.example/canaveda",
  BETTER_AUTH_SECRET: "a".repeat(32),
  BETTER_AUTH_URL: "https://canaveda.example",
  BLOB_READ_WRITE_TOKEN: "blob-token",
};

describe("parseServerEnv", () => {
  it("supplies development defaults for an empty environment", () => {
    const env = parseServerEnv({});

    expect(env.NODE_ENV).toBe("development");
    expect(env.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
  });

  it("rejects an invalid application URL", () => {
    expect(() => parseServerEnv({ NEXT_PUBLIC_APP_URL: "not a url" })).toThrow(
      /NEXT_PUBLIC_APP_URL/,
    );
  });

  it("rejects an authentication secret shorter than 32 characters", () => {
    expect(() => parseServerEnv({ BETTER_AUTH_SECRET: "too-short" })).toThrow(/BETTER_AUTH_SECRET/);
  });

  it("treats empty integration assignments as absent", () => {
    const env = parseServerEnv({
      DATABASE_URL: "",
      DATABASE_URL_UNPOOLED: "",
      BETTER_AUTH_SECRET: "",
      BLOB_READ_WRITE_TOKEN: "",
    });

    expect(env.DATABASE_URL).toBeUndefined();
    expect(env.BETTER_AUTH_SECRET).toBeUndefined();
    expect(env.BLOB_READ_WRITE_TOKEN).toBeUndefined();
  });
});

describe("assertProductionEnv", () => {
  it("does nothing outside production", () => {
    expect(() => assertProductionEnv({ NODE_ENV: "test" })).not.toThrow();
  });

  it("reports every missing production variable", () => {
    expect(() =>
      assertProductionEnv({
        NODE_ENV: "production",
        NEXT_PUBLIC_APP_URL: "https://canaveda.example",
      }),
    ).toThrow(/DATABASE_URL.*DATABASE_URL_UNPOOLED.*BETTER_AUTH_SECRET.*BLOB_READ_WRITE_TOKEN/);
  });

  it("accepts a complete production environment", () => {
    expect(() => assertProductionEnv(validProductionEnv)).not.toThrow();
  });

  it("requires https for the public application URL", () => {
    expect(() =>
      assertProductionEnv({
        ...validProductionEnv,
        NEXT_PUBLIC_APP_URL: "http://canaveda.example",
      }),
    ).toThrow(/https/);
  });
});
