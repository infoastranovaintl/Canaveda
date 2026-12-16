import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createAuth, type Auth } from "./server";

const migrationDirectory = fileURLToPath(new URL("../../database/drizzle", import.meta.url));

const password = "correct horse battery staple";
const email = "asha@canaveda.example";

let pg: PGlite;
let auth: Auth;

beforeAll(async () => {
  pg = new PGlite();
  const db = drizzle(pg);

  const files = (await readdir(migrationDirectory)).filter((file) => file.endsWith(".sql")).sort();

  for (const file of files) {
    await pg.exec(await readFile(join(migrationDirectory, file), "utf8"));
  }

  auth = createAuth({
    db,
    baseURL: "http://localhost:3001",
    secret: "test-secret-that-is-at-least-32-characters",
  });
});

afterAll(async () => {
  await pg.close();
});

describe("authentication", () => {
  it("creates a customer with an Argon2id credential", async () => {
    const result = await auth.api.signUpEmail({
      body: { name: "Asha", email, password },
    });

    expect(result.user.email).toBe(email);

    const stored = await pg.query<{ role: string; password: string }>(
      `SELECT u.role, a.password
       FROM "user" u
       JOIN account a ON a.user_id = u.id
       WHERE u.email = $1`,
      [email],
    );

    expect(stored.rows[0]?.role).toBe("customer");
    expect(stored.rows[0]?.password).toMatch(/^\$argon2id\$/);
    expect(stored.rows[0]?.password).not.toContain(password);
  });

  it("rejects a wrong password and accepts the right one", async () => {
    await expect(
      auth.api.signInEmail({
        body: { email, password: "this is the wrong password" },
      }),
    ).rejects.toThrow();

    const result = await auth.api.signInEmail({
      body: { email, password },
    });

    expect(result.user.email).toBe(email);
    expect(result.token).toBeTruthy();
  });

  it("does not let a sign-up request choose a privileged role", async () => {
    try {
      await auth.api.signUpEmail({
        body: {
          name: "Mallory",
          email: "mallory@canaveda.example",
          password,
          role: "super_admin",
        } as never,
      });
    } catch {
      // Rejecting the field is also an acceptable outcome.
    }

    const result = await pg.query<{ count: number }>(
      `SELECT count(*)::int AS count FROM "user" WHERE role = 'super_admin'`,
    );

    expect(result.rows[0]?.count).toBe(0);
  });
});
