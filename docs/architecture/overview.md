# CANAVEDA architecture overview

## Context

The workspace was empty at the start of the project except for a logo file. This is a
greenfield build. The target is one production-grade Next.js application inside a pnpm
and Turborepo monorepo, deployed to Vercel with Neon PostgreSQL.

## System shape

```text
Browser
  |
  v
Next.js App Router (apps/web)
  |-- Server Components and Server Actions
  |-- Route Handlers for auth, webhooks, uploads and public APIs
  |
  |-- packages/ui, theme        presentation
  |-- packages/domain           pure business rules and money
  |-- packages/validation       shared Zod schemas
  |-- packages/auth             Better Auth configuration and permissions (Phase 4)
  |-- packages/database         Drizzle schema and PostgreSQL client (Phase 3)
  v
Neon PostgreSQL, Vercel Blob, email and payment providers
```

The application is the only deployable unit. There is no Express server and no second
frontend. UI components never query the database. Database access stays in server-only
modules.

## Current packages

| Package                | Responsibility                                         |
| ---------------------- | ------------------------------------------------------ |
| `@canaveda/config`     | Environment parsing and production readiness checks    |
| `@canaveda/domain`     | Money arithmetic in integer minor units                |
| `@canaveda/theme`      | Semantic colour, type, radius and spacing tokens       |
| `@canaveda/ui`         | Shared accessible components and the `cn` helper       |
| `@canaveda/test-utils` | Component rendering with user-event and axe checks     |
| `@canaveda/auth`       | Better Auth, Argon2id, roles and permissions           |
| `@canaveda/validation` | Reusable input, auth and media schemas                 |
| `@canaveda/database`   | Drizzle schema, migration, seed and PostgreSQL helpers |

## Rendering and caching

Server Components are the default. Client Components are limited to interaction,
browser APIs and local state. Public catalogue and content queries will use Cache
Components with granular cache tags when they are implemented. Customer, cart,
checkout, payment and administrative data are never placed in shared public caches.

Checkout will recompute prices, discounts, tax, shipping and stock on the server inside
a database transaction. Browser-submitted financial values are treated as untrusted
input.

## Authentication and authorization

Better Auth uses the Drizzle adapter, Argon2id password hashing, HTTP-only cookies and
role-based permissions. The permission catalogue lives in `@canaveda/auth`; it is
deliberately independent of UI visibility. Every server action and route handler checks
authentication and permission before it touches data.

The first super administrator is created through a protected, one-time bootstrap
command. It refuses to run when a super administrator exists. No administrator
credentials are stored in source code.

Email verification is disabled until an email provider is configured. Public sign-up
only creates customers; the role additional field is not accepted from the browser.

## Catalogue administration

Products, variants, categories and collections are managed at `/admin/catalogue`.
Products start as drafts and can become active only with at least one active variant.
Variants use a unique SKU, integer minor-unit prices and an ISO 4217 currency. Product
images must be public and ready in the media library. An active product cannot lose its
last active variant.

No products, prices or stock are seeded. The admin enters confirmed business data.
Stock and inventory movements remain for a later phase.

## Money

All monetary values are integer minor units plus an ISO 4217 currency code. Floating
point arithmetic is not used for totals. Formatting is the only place where minor units
are divided for display.

## Media

Vercel Blob is the only image store. Uploads use signed client uploads. The server
validates the session, pending row, pathname, owner, declared type and size before it
issues a token. After upload it downloads the blob, checks the real image header with
`sharp`, and marks the row ready only when the type, size, dimensions and pixel count
pass. Public and private assets use separate Blob stores and tokens, because one Vercel
Blob store cannot be both public and private. Private assets use an authenticated
preview route.

The Blob completion callback does not fire on localhost, so the browser calls an
idempotent completion action. The callback uses the same service in production.

## Testing and quality gates

- Vitest covers domain rules, environment validation, theme completeness and shared
  UI components.
- React Testing Library and user-event drive component behaviour; axe-core checks
  dialogs, tabs and form fields in jsdom.
- ESLint, Prettier and strict TypeScript run in CI.
- Later phases add Playwright, full-page browser accessibility checks, database
  integration tests with real PostgreSQL and security scanning.
- The CI pipeline is in `.github/workflows/ci.yml`.

## Phase plan

| Phase | Scope                                            | Status      |
| ----- | ------------------------------------------------ | ----------- |
| 0     | Repository inspection and architecture           | Complete    |
| 1     | Monorepo foundation, tooling, theme skeleton, CI | Complete    |
| 2     | Full theme, component system, motion foundations | Complete    |
| 3     | Neon and Drizzle schema, migrations, seeds       | Complete    |
| 4     | Better Auth, Argon2id, roles, bootstrap          | Complete    |
| 5     | Vercel Blob media system                         | Complete    |
| 6     | Catalogue and product administration             | Complete    |
| 7     | Storefront                                       | Not started |
| 8     | Customer account portal                          | Not started |
| 9     | Cart and checkout                                | Not started |
| 10    | Payments, orders, fulfilment, returns            | Not started |
| 11    | Administration dashboard, CMS and analytics      | Not started |
| 12    | SEO, security hardening and content              | Not started |
| 13    | Full test and security verification              | Not started |
| 14    | Production deployment                            | Not started |

## Decisions and trade-offs

1. **TypeScript 5.9 instead of 7.0.** Version 7 is the native compiler release. The
   Next.js, ESLint and Vitest toolchain is verified against 5.9, so the project pins
   the compatible stable line. Revisit after the toolchain declares support.
2. **Source-only workspace packages.** Internal packages export TypeScript source and
   are transpiled by Next.js. This removes an extra build step and keeps types exact.
3. **Shared test utilities.** `@canaveda/test-utils` owns the rendering helper and the
   axe wrapper, so component tests do not repeat setup.
4. **Theme tokens in CSS variables.** The theme package owns values; the application
   maps them into Tailwind v4 theme variables. Components use semantic utilities only.
5. **No business claims in seed copy.** The current page describes material categories
   from the approved brief and avoids production capacity, certification or history
   claims.
6. **Sparse motion.** Lenis smooth scrolling and one GSAP reveal are the only page
   motion. Both are disabled when the user prefers reduced motion; overlays use CSS
   transitions only.
7. **Development-only reference route.** `/design` exercises the component system,
   sets `noindex` and calls `notFound()` outside development. It is not linked from
   public pages.

## Known risks

- Payment provider, currency, tax, shipping and legal details are unresolved. Live
  checkout must stay disabled until they are supplied and verified.
- Argon2id performance on serverless functions must be measured before production.
- Email verification is disabled because no email provider is configured.
- The live hosted-postgres migration, Blob upload and browser auth flow still need a
  check with real credentials.
- Cache Components behavior must be verified against the installed Next.js version
  during Phase 7.
- The supplied logo is a traced SVG with a background rectangle; a production SVG mark
  is still needed.
- Reduced-motion behaviour and full-page accessibility need a manual browser pass on
  real devices before launch.
