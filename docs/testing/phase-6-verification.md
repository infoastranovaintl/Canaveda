# Phase 6 verification

Date: 14 December 2026

## Scope

- Product list with search and status filters.
- Product create and edit form for copy, category, materials, collections, public images,
  SEO and publishing state.
- Variant create and edit form with SKU, price, compare-at price, currency, weight,
  barcode and active state.
- Category create and edit with optional parent.
- Collection create and edit with draft, published and archived states.
- Permission checks for product, category and collection actions.

No products, prices or stock are seeded. No schema migration was needed; Phase 3 already
contains the catalogue tables.

## Checks

| Check                         | Command                                   | Result          |
| ----------------------------- | ----------------------------------------- | --------------- |
| Domain slug and money helpers | `pnpm --filter @canaveda/domain test`     | 17 tests passed |
| Catalogue input schemas       | `pnpm --filter @canaveda/validation test` | 19 tests passed |
| Catalogue database rows       | `pnpm --filter @canaveda/database test`   | 6 tests passed  |
| Web TypeScript                | `pnpm --filter @canaveda/web typecheck`   | Passed          |
| Full repository gate          | `pnpm check`                              | Passed          |

## Covered behaviour

- Slugs are deterministic and safe.
- Price input converts to integer minor units and rejects too many decimals.
- Product, variant, category and collection fields are validated.
- Duplicate material, collection and image IDs are rejected.
- A category, product and variant with an integer price insert correctly in PostgreSQL.
- Duplicate product slugs and negative variant prices are rejected by the database.

## Not verified

- A live Neon query for the product list or form. No Neon connection is available.
- A browser pass of `/admin/catalogue`, `/admin/catalogue/new` or the edit page. These
  pages need a live database and an authenticated staff session.
- The full create, save, activate and archive flow against real records.
