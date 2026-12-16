import { parseServerEnv } from "@canaveda/config";
import * as databaseSchema from "@canaveda/database";
import { accounts, createDatabase, sessions, users, verifications } from "@canaveda/database";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { hashPassword, verifyPassword } from "./password";

type AuthDatabase = Parameters<typeof drizzleAdapter>[0];

export interface CreateAuthOptions {
  db: AuthDatabase;
  baseURL: string;
  secret: string;
  trustedOrigins?: string[];
}

const authSchema = {
  ...databaseSchema,
  user: users,
  session: sessions,
  account: accounts,
  verification: verifications,
};

/**
 * The schema is passed explicitly because the Drizzle exports are plural while Better
 * Auth uses the singular model names user, session, account and verification.
 */
export function createAuth({ db, baseURL, secret, trustedOrigins = [baseURL] }: CreateAuthOptions) {
  return betterAuth({
    appName: "CANAVEDA",
    baseURL,
    secret,
    trustedOrigins,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: authSchema,
    }),
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      // Email delivery is not configured yet. Verification is required before launch.
      requireEmailVerification: false,
      password: {
        hash: hashPassword,
        verify: verifyPassword,
      },
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "customer",
          input: false,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;

const globalAuth = globalThis as typeof globalThis & {
  __canavedaAuth?: { cacheKey: string; auth: Auth };
};

export function getAuth(): Auth {
  const env = parseServerEnv();

  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required before authentication can start.");
  }

  if (!env.BETTER_AUTH_SECRET) {
    throw new Error("BETTER_AUTH_SECRET is required before authentication can start.");
  }

  const baseURL = env.BETTER_AUTH_URL ?? env.NEXT_PUBLIC_APP_URL;
  const cacheKey = `${env.DATABASE_URL}|${baseURL}`;

  if (globalAuth.__canavedaAuth?.cacheKey === cacheKey) {
    return globalAuth.__canavedaAuth.auth;
  }

  const trustedOrigins = [baseURL];

  // Development is served on both localhost and the local network. Next.js accepts
  // LAN hosts through allowedDevOrigins, so auth must accept the same origins.
  if (process.env.NODE_ENV !== "production") {
    const port = new URL(baseURL).port;
    trustedOrigins.push(
      `http://192.168.1.*${port ? `:${port}` : ""}`,
      `http://192.168.*.*${port ? `:${port}` : ""}`,
    );
  }

  const auth = createAuth({
    db: createDatabase(env.DATABASE_URL),
    baseURL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins,
  });

  globalAuth.__canavedaAuth = { cacheKey, auth };

  return auth;
}
