import { createRequire } from "node:module";

import { parseServerEnv } from "@canaveda/config";
import { createDatabase, users } from "@canaveda/database";
import { getAuth } from "@canaveda/auth/server";
import { emailSchema, passwordSchema, personNameSchema } from "@canaveda/validation";
import { eq } from "drizzle-orm";

// @next/env is CommonJS, so a named ESM import fails under tsx. Require it instead.
const require = createRequire(import.meta.url);
const { loadEnvConfig } = require("@next/env") as typeof import("@next/env");

// Next loads .env.local for the app. A plain tsx script must do it explicitly.
loadEnvConfig(process.cwd());

async function bootstrap() {
  const env = parseServerEnv();

  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required for the administrator bootstrap.");
  }

  const email = emailSchema.parse(process.env.BOOTSTRAP_ADMIN_EMAIL);
  const password = passwordSchema.parse(process.env.BOOTSTRAP_ADMIN_PASSWORD);
  const name = personNameSchema.parse(process.env.BOOTSTRAP_ADMIN_NAME);

  const db = createDatabase(env.DATABASE_URL);
  const existingSuperAdmin = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, "super_admin"))
    .limit(1);

  if (existingSuperAdmin.length > 0) {
    throw new Error("A super administrator already exists. Bootstrap is closed.");
  }

  const auth = getAuth();
  const result = await auth.api.signUpEmail({
    body: { name, email, password },
  });

  await db
    .update(users)
    .set({ role: "super_admin", updatedAt: new Date() })
    .where(eq(users.id, result.user.id));

  console.log(`Created super administrator ${result.user.email} (${result.user.id}).`);
  console.log("Remove the bootstrap password from your shell environment now.");
}

bootstrap().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Administrator bootstrap failed.");
  process.exitCode = 1;
});
