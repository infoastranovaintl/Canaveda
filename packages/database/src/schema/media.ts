import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { users } from "./auth";

export const mediaStatusEnum = pgEnum("media_status", ["pending", "ready", "failed"]);
export const mediaVisibilityEnum = pgEnum("media_visibility", ["public", "private"]);

// This database is shared with another app that uses the name "media" for its
// own table. Canaveda's media rows live in "legacy_media".
export const media = pgTable(
  "legacy_media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    pathname: text("pathname").notNull(),
    url: text("url"),
    mimeType: text("mime_type").notNull(),
    sizeBytes: integer("size_bytes"),
    width: integer("width"),
    height: integer("height"),
    alt: text("alt").default("").notNull(),
    status: mediaStatusEnum("status").default("pending").notNull(),
    visibility: mediaVisibilityEnum("visibility").default("public").notNull(),
    uploadedById: text("uploaded_by_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("media_pathname_unique").on(table.pathname),
    index("media_status_idx").on(table.status),
    index("media_uploaded_by_id_idx").on(table.uploadedById),
    index("media_created_at_idx").on(table.createdAt),
    check("media_size_non_negative", sql`${table.sizeBytes} IS NULL OR ${table.sizeBytes} >= 0`),
    check(
      "media_dimensions_positive",
      sql`(${table.width} IS NULL OR ${table.width} > 0) AND (${table.height} IS NULL OR ${table.height} > 0)`,
    ),
    check(
      "media_ready_requires_url",
      sql`${table.status} <> 'ready' OR (${table.url} IS NOT NULL AND ${table.sizeBytes} IS NOT NULL)`,
    ),
  ],
);
