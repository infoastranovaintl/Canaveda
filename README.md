# CANAVEDA

Premium natural-fibre commerce platform for CANAVEDA. The repository is a pnpm and
Turborepo monorepo with a single Next.js application and shared domain, database,
authentication, validation, theme and UI packages.

## Status

Phases 1–6 are implemented:

- the full theme, component system and motion foundations;
- the PostgreSQL and Drizzle schema, migration and six-material seed;
- Better Auth with Argon2id passwords, roles, route guards and a one-time bootstrap;
- the Vercel Blob media system with signed client uploads and server image checks;
- catalogue administration for products, variants, categories and collections.

The storefront, cart, checkout, payments and full account portal are later phases. The
internal component reference is available at `/design` in development only.

Live Blob credentials are not in this repository. Development runs against the local
PostgreSQL server started by `pnpm db:local:start`. The schema, auth and image rules are
also tested against embedded PostgreSQL and generated images, but a real Blob upload and
a deployed auth cookie flow still need a manual check after the credentials are supplied.

See `docs/architecture/overview.md` for the architecture and phase plan,
`docs/design-system.md` for component and motion rules,
`docs/testing/phase-3-5-verification.md` for the current checks, and
`docs/business/open-questions.md` for the business decisions that are still required.

## Requirements

- Node.js 22 or newer
- pnpm 12 (`npm install --global pnpm@12`)
- PostgreSQL for development, either local (`pnpm db:local:start`) or hosted
- A hosted PostgreSQL connection string for preview and production (Neon works)
- Vercel Blob store

## Setup

```bash
pnpm install
cp .env.example apps/web/.env.local
```

Start a local PostgreSQL server. The helper downloads portable PostgreSQL binaries on
first use, keeps the data outside the repository and creates the `canaveda` database:

```bash
pnpm db:local:start
```

Set these values in `apps/web/.env.local`:

```dotenv
NEXT_PUBLIC_APP_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=<openssl rand -base64 32>
DATABASE_URL=postgresql://canaveda@localhost:5432/canaveda
DATABASE_URL_UNPOOLED=postgresql://canaveda@localhost:5432/canaveda
BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
BLOB_PRIVATE_READ_WRITE_TOKEN=vercel_blob_rw_...
```

The same `pg` driver connects to a hosted provider in preview and production. Replace
the two database values with the provider connection string there; no code change is
needed. Stop or inspect the local server with `pnpm db:local:stop` and
`pnpm db:local:status`.

`BLOB_READ_WRITE_TOKEN` is the public store and is required. The private token is
optional. Vercel Blob stores are either public or private, so both image types need
one public store and one private store.

`BETTER_AUTH_URL` must be the exact browser origin, including the port. The development
server currently runs on port 3001 if port 3000 is busy; change both URLs to match.

Apply the schema and seed the material records:

```bash
pnpm --filter @canaveda/database db:migrate
pnpm --filter @canaveda/database db:seed
```

The database commands read `DATABASE_URL_UNPOOLED` or `DATABASE_URL` from the shell.
Next.js loads `apps/web/.env.local` automatically, but Drizzle and tsx do not. Export the
two database variables in the shell before running these commands:

```bash
export DATABASE_URL="postgresql://canaveda@localhost:5432/canaveda"
export DATABASE_URL_UNPOOLED="$DATABASE_URL"
```

Create the first super administrator once, after the migration. The script loads
`apps/web/.env.local`, refuses to run when a super administrator already exists, and
never stores the password:

```bash
BOOTSTRAP_ADMIN_NAME="..." \
BOOTSTRAP_ADMIN_EMAIL="..." \
BOOTSTRAP_ADMIN_PASSWORD="..." \
pnpm --filter @canaveda/web bootstrap:admin
```

Then start the application:

```bash
pnpm dev
```

The application starts at http://localhost:3000. The catalogue is at
`/admin/catalogue`, the media library is at `/admin/media`, and the account page is at
`/account`.

## Authentication

- Better Auth uses the Drizzle adapter with the `user`, `session`, `account` and
  `verification` tables.
- Passwords use Argon2id with 19 MiB memory, 2 iterations and one lane.
- Public sign-up always creates a `customer`. The role field is not accepted from the
  browser.
- The one-time bootstrap promotes the first account to `super_admin`.
- Every server action and guarded route checks the session and the role permission.
- Email verification is disabled because no email provider is configured. Enable it
  before launch. See `docs/business/open-questions.md`.

## Catalogue

- Products start as drafts. A product needs at least one active variant before it can
  become active.
- Product records hold confirmed copy, materials, collections and public images. The
  admin does not invent prices, stock or business claims.
- Variants hold a unique SKU, an integer minor-unit price, an ISO 4217 currency and an
  optional compare-at price, weight and barcode.
- Only public, ready media can attach to a product. An active product cannot lose its
  last active variant.
- Categories and collections are managed in the same admin. Collections use draft,
  published and archived states. No sample products are seeded.
- Stock and inventory movements are not part of this phase.

## Media

- Uploads use signed client tokens from `/api/media/upload`. The server checks the
  session, the pending media row, the pathname and the owner before it issues a token.
- JPEG, PNG, WebP and AVIF are accepted, up to 10 MB and 8000 pixels per side.
- After upload, the server downloads the blob and reads its real header with `sharp`.
  The MIME type, size, dimensions and pixel count must all pass before the row becomes
  `ready`.
- Public and private Blob access use separate stores and tokens. The upload route picks
  the store from the pending row. Private previews use an authenticated image route, not
  a public URL.
- Alt text can be edited. Deleting an item removes the Blob object and the database row.
- The Blob completion callback does not fire on localhost. The browser calls a server
  action to finalize the record instead. The callback and the action share the same
  idempotent service.

## Commands

| Command                                       | Purpose                                   |
| --------------------------------------------- | ----------------------------------------- |
| `pnpm dev`                                    | Start the application in development mode |
| `pnpm build`                                  | Build all packages and the application    |
| `pnpm lint`                                   | Run ESLint across the monorepo            |
| `pnpm typecheck`                              | Run TypeScript checks across the monorepo |
| `pnpm test`                                   | Run unit tests across the monorepo        |
| `pnpm format`                                 | Format the repository with Prettier       |
| `pnpm format:check`                           | Verify formatting without changing files  |
| `pnpm check`                                  | Run format, lint, types, tests and build  |
| `pnpm --filter @canaveda/database db:migrate` | Apply pending migrations                  |
| `pnpm --filter @canaveda/database db:seed`    | Seed the six material records             |
| `pnpm --filter @canaveda/web bootstrap:admin` | Create the first super administrator      |

## Structure

```text
apps/web                 Next.js App Router application
packages/auth            Better Auth, Argon2id, roles and permissions
packages/config          Environment schema and production checks
packages/database        Drizzle schema, migration, seed and PostgreSQL helpers
packages/domain          Money and business rules
packages/test-utils      Component rendering and axe helpers
packages/theme           Design tokens and theme variables
packages/ui              Shared React components
packages/validation      Reusable Zod schemas
docs/                    Architecture, design system and business documentation
```

## Environment safety

- Secrets belong in `apps/web/.env.local` in development and in Vercel environment
  variables in preview and production.
- Never add the `NEXT_PUBLIC_` prefix to a secret.
- Production startup fails with a clear error when required database, auth or Blob
  configuration is missing.
- Empty assignments in a copied environment file are treated as absent.
- The bootstrap password must be passed inline or through a secret manager. Do not save
  it in a file, and remove it from the shell after the command.
- `packages/database` migration commands read `DATABASE_URL_UNPOOLED` from the shell
  environment. Do not run destructive commands against production data.

## Deployment

Deployment is not configured yet. It is part of Phase 14, after checkout and the full
account portal exist. The Vercel project, Neon branches, environment variables,
migrations and rollback steps will be documented before the first production release.
