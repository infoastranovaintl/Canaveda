import { z } from "zod";

/**
 * A copied .env file usually contains empty assignments for integrations that are not
 * configured yet. Treat those as absent so optional integrations stay optional.
 */
const optionalUrl = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.url().optional(),
);

const optionalText = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().min(1).optional(),
);

/**
 * Server-side environment schema.
 *
 * Only variables that the application actually needs are required here. Integration
 * variables stay optional until their feature is enabled, so a developer can run the
 * parts of the application that do not need those services.
 */
export const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),

  DATABASE_URL: optionalUrl,
  DATABASE_URL_UNPOOLED: optionalUrl,

  BETTER_AUTH_SECRET: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().min(32).optional(),
  ),
  BETTER_AUTH_URL: optionalUrl,

  BLOB_READ_WRITE_TOKEN: optionalText,
  BLOB_PRIVATE_READ_WRITE_TOKEN: optionalText,

  EMAIL_PROVIDER: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.enum(["resend"]).optional(),
  ),
  EMAIL_API_KEY: optionalText,
  EMAIL_FROM: optionalText,

  PAYMENT_PROVIDER: optionalText,
  PAYMENT_SECRET_KEY: optionalText,
  PAYMENT_WEBHOOK_SECRET: optionalText,
  PAYMENT_PUBLIC_KEY: optionalText,

  SENTRY_DSN: optionalUrl,
  NEXT_PUBLIC_UMAMI_WEBSITE_ID: optionalText,
  NEXT_PUBLIC_UMAMI_SCRIPT_URL: optionalUrl,
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

const PRODUCTION_REQUIRED = [
  "DATABASE_URL",
  "DATABASE_URL_UNPOOLED",
  "BETTER_AUTH_SECRET",
  "BETTER_AUTH_URL",
  "BLOB_READ_WRITE_TOKEN",
] as const satisfies readonly (keyof ServerEnv)[];

function formatIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => `${issue.path.join(".") || "environment"}: ${issue.message}`)
    .join("; ");
}

/**
 * Parse and validate server environment variables. The error message names invalid
 * keys and never includes their values.
 */
export function parseServerEnv(input: NodeJS.ProcessEnv = process.env): ServerEnv {
  const result = serverEnvSchema.safeParse(input);

  if (!result.success) {
    throw new Error(`Invalid environment configuration: ${formatIssues(result.error)}`);
  }

  return result.data;
}

/**
 * Fail fast when production starts without configuration required by the features
 * that are already part of the application.
 */
export function assertProductionEnv(input: NodeJS.ProcessEnv = process.env): void {
  const env = parseServerEnv(input);

  if (env.NODE_ENV !== "production") {
    return;
  }

  const missing = PRODUCTION_REQUIRED.filter((key) => !env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required production environment variables: ${missing.join(", ")}. ` +
        "Add them in the deployment environment before starting the application.",
    );
  }

  if (!env.NEXT_PUBLIC_APP_URL.startsWith("https://")) {
    throw new Error("NEXT_PUBLIC_APP_URL must use https in production.");
  }

  if (env.BETTER_AUTH_URL && !env.BETTER_AUTH_URL.startsWith("https://")) {
    throw new Error("BETTER_AUTH_URL must use https in production.");
  }
}
