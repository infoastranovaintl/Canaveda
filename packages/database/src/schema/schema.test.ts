import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { materialSeed, seedDatabase } from "../seed";

let pg: PGlite;
let db: ReturnType<typeof drizzle>;

const migrationDirectory = fileURLToPath(new URL("../../drizzle", import.meta.url));

beforeAll(async () => {
  pg = new PGlite();
  db = drizzle(pg);

  const files = (await readdir(migrationDirectory)).filter((file) => file.endsWith(".sql")).sort();

  for (const file of files) {
    await pg.exec(await readFile(join(migrationDirectory, file), "utf8"));
  }
});

afterAll(async () => {
  await pg.close();
});

describe("database migrations", () => {
  it("creates the complete commerce schema", async () => {
    const result = await pg.query<{ tablename: string }>(
      "SELECT tablename FROM pg_tables WHERE schemaname = 'public'",
    );
    const tables = result.rows.map((row) => row.tablename);

    expect(tables).toHaveLength(31);
    expect(tables).toEqual(
      expect.arrayContaining([
        "user",
        "session",
        "account",
        "verification",
        "materials",
        "products",
        "product_variants",
        "inventory",
        "carts",
        "orders",
        "payments",
        "returns",
        "media",
        "audit_logs",
        "content_pages",
      ]),
    );
  });

  it("seeds the six material records idempotently", async () => {
    await seedDatabase(db);
    await seedDatabase(db);

    const result = await pg.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM materials",
    );
    const hemp = await pg.query<{ family: string; description: string }>(
      "SELECT family, description FROM materials WHERE slug = 'hemp'",
    );

    expect(result.rows[0]?.count).toBe(materialSeed.length);
    expect(hemp.rows[0]?.family).toBe("Bast fibre");
    expect(hemp.rows[0]?.description).toContain("durable");
  });

  it("enforces unique emails", async () => {
    await pg.query(
      "INSERT INTO \"user\" (id, name, email, role) VALUES ('user-1', 'Test User', 'test@example.com', 'customer')",
    );

    await expect(
      pg.query(
        "INSERT INTO \"user\" (id, name, email, role) VALUES ('user-2', 'Other User', 'test@example.com', 'customer')",
      ),
    ).rejects.toThrow();
  });

  it("rejects an order whose total does not match its parts", async () => {
    const address = JSON.stringify({
      fullName: "Test User",
      line1: "1 Test Street",
      city: "Kathmandu",
      postalCode: "44600",
      countryCode: "NP",
    });

    await expect(
      pg.query(
        `INSERT INTO orders
          (order_number, email, currency, subtotal_minor, discount_minor, shipping_minor, tax_minor, total_minor, shipping_address)
         VALUES ('TEST-1001', 'test@example.com', 'NPR', 1000, 0, 0, 0, 999, $1)`,
        [address],
      ),
    ).rejects.toThrow();

    await pg.query(
      `INSERT INTO orders
        (order_number, email, currency, subtotal_minor, discount_minor, shipping_minor, tax_minor, total_minor, shipping_address)
       VALUES ('TEST-1002', 'test@example.com', 'NPR', 1000, 0, 0, 0, 1000, $1)`,
      [address],
    );

    const result = await pg.query<{ count: number }>("SELECT count(*)::int AS count FROM orders");

    expect(result.rows[0]?.count).toBe(1);
  });

  it("stores a categorised product and an integer-priced variant", async () => {
    const category = await pg.query<{ id: string }>(
      "INSERT INTO categories (name, slug) VALUES ('Cloth', 'cloth') RETURNING id",
    );
    const product = await pg.query<{ id: string }>(
      `INSERT INTO products (name, slug, category_id, status)
       VALUES ('Test cloth', 'test-cloth', $1, 'draft')
       RETURNING id`,
      [category.rows[0]?.id],
    );

    const variant = await pg.query<{ price_minor: number; currency: string }>(
      `INSERT INTO product_variants (product_id, sku, title, price_minor, currency)
       VALUES ($1, 'TEST-CLOTH', 'Natural', 12500, 'NPR')
       RETURNING price_minor, currency`,
      [product.rows[0]?.id],
    );

    expect(variant.rows[0]).toEqual({ price_minor: 12500, currency: "NPR" });

    await expect(
      pg.query(
        "INSERT INTO products (name, slug, status) VALUES ('Duplicate', 'test-cloth', 'draft')",
      ),
    ).rejects.toThrow();

    await expect(
      pg.query(
        `INSERT INTO product_variants (product_id, sku, title, price_minor, currency)
         VALUES ($1, 'TEST-NEGATIVE', 'Negative', -1, 'NPR')`,
        [product.rows[0]?.id],
      ),
    ).rejects.toThrow();
  });

  it("stores a content page and enforces a unique slug", async () => {
    await pg.query(
      `INSERT INTO content_pages (slug, title, body, status, published_at)
       VALUES ('shipping', 'Shipping', 'Delivery details.', 'published', now())`,
    );

    const result = await pg.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM content_pages WHERE status = 'published'",
    );

    expect(result.rows[0]?.count).toBe(1);

    await expect(
      pg.query(
        `INSERT INTO content_pages (slug, title, body) VALUES ('shipping', 'Other', 'Text')`,
      ),
    ).rejects.toThrow();
  });

  it("rejects a media row marked ready without a URL", async () => {
    await expect(
      pg.query(
        `INSERT INTO media (pathname, mime_type, size_bytes, status)
         VALUES ('media/test/image.png', 'image/png', 100, 'ready')`,
      ),
    ).rejects.toThrow();
  });
});
