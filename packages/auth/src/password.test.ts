import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "./password";

describe("password hashing", () => {
  it("creates a unique Argon2id hash and verifies the password", async () => {
    const password = "correct horse battery staple";
    const first = await hashPassword(password);
    const second = await hashPassword(password);

    expect(first.startsWith("$argon2id$")).toBe(true);
    expect(first).not.toBe(second);
    await expect(verifyPassword({ hash: first, password })).resolves.toBe(true);
  });

  it("rejects a wrong password", async () => {
    const stored = await hashPassword("correct horse battery staple");

    await expect(verifyPassword({ hash: stored, password: "wrong" })).resolves.toBe(false);
  });

  it("returns false for a malformed stored hash", async () => {
    await expect(verifyPassword({ hash: "not-a-hash", password: "anything" })).resolves.toBe(false);
  });
});
