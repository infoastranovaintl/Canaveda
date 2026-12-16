import { describe, expect, it } from "vitest";

import { personNameSchema, signInSchema, signUpSchema } from "./auth";

describe("auth validation", () => {
  it("normalizes a sign-up name and email", () => {
    const result = signUpSchema.parse({
      name: "  Asha  ",
      email: "  ASHA@CANAVEDA.EXAMPLE ",
      password: "a".repeat(12),
    });

    expect(result.name).toBe("Asha");
    expect(result.email).toBe("asha@canaveda.example");
  });

  it("rejects a sign-up password shorter than 12 characters", () => {
    const result = signUpSchema.safeParse({
      name: "Asha",
      email: "asha@canaveda.example",
      password: "a".repeat(11),
    });

    expect(result.success).toBe(false);
  });

  it("requires a password to sign in but does not apply the sign-up minimum", () => {
    expect(signInSchema.safeParse({ email: "asha@canaveda.example", password: "" }).success).toBe(
      false,
    );
    expect(
      signInSchema.safeParse({ email: "asha@canaveda.example", password: "old-password" }).success,
    ).toBe(true);
  });

  it("rejects a one-character name", () => {
    expect(personNameSchema.safeParse("A").success).toBe(false);
  });
});
