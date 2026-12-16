import { defineConfig } from "drizzle-kit";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;

if (!url) {
  throw new Error(
    "Set DATABASE_URL_UNPOOLED (preferred) or DATABASE_URL before running Drizzle commands.",
  );
}

export default defineConfig({
  schema: [
    "./src/schema/auth.ts",
    "./src/schema/catalogue.ts",
    "./src/schema/commerce.ts",
    "./src/schema/content.ts",
    "./src/schema/media.ts",
    "./src/schema/operations.ts",
    "./src/schema/reviews.ts",
    "./src/schema/relations.ts",
  ],
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url },
  strict: true,
  verbose: true,
});
