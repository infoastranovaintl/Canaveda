# Phase 3–5 verification

Date: 14 December 2026

## Automated checks

| Check                                       | Command                                   | Result                                                                                          |
| ------------------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Database migrations, seed and constraints   | `pnpm --filter @canaveda/database test`   | 5 tests passed                                                                                  |
| Better Auth sign-up, sign-in and role guard | `pnpm --filter @canaveda/auth test`       | 13 tests passed                                                                                 |
| Argon2id hashing                            | `pnpm --filter @canaveda/auth test`       | 3 tests passed                                                                                  |
| Auth and media validation                   | `pnpm --filter @canaveda/validation test` | 14 tests passed                                                                                 |
| Real image header inspection                | `pnpm --filter @canaveda/web test`        | 3 tests passed                                                                                  |
| Web TypeScript                              | `pnpm --filter @canaveda/web typecheck`   | Passed                                                                                          |
| Full repository gate                        | `pnpm check`                              | Passed: format, lint, types, tests, build                                                       |
| Browser visual check                        | Production build on `127.0.0.1:3003`      | Geom font, hidden scrollbars, full-radius buttons, theme transition and sign-in validation seen |

The database and auth tests run against PGlite with the generated migration
`packages/database/drizzle/0000_init.sql`. The image tests use `sharp` to generate real
PNG bytes and then check the dimensions, a mismatched declared type and invalid bytes.

## Covered behaviour

- The migration creates 30 tables with the expected auth, catalogue, commerce, media and
  operations tables.
- The seed is idempotent and creates six materials.
- Unique emails, order total consistency and the ready-media URL rule are enforced.
- Sign-up creates a customer and stores an Argon2id hash.
- A wrong password is rejected and the right password creates a session.
- A sign-up request cannot choose a privileged role.
- Empty environment assignments are treated as absent.
- Media schemas reject unsupported types, files over 10 MB and malformed IDs.
- `sharp` reads real PNG dimensions and rejects fake images.

## Not verified

- A live Neon migration, seed and query. No Neon connection string is available.
- A real Vercel Blob upload, private download or delete. No Blob token is available.
  Public and private images need separate Blob stores and tokens.
- A browser sign-in round trip against a real database. The route and client compile,
  but no live database was connected.
- Serverless Argon2id latency and memory use.
- The `/admin/media` page was not opened in a browser without a database and Blob store.

These checks need the credentials in `apps/web/.env.local` and a browser pass.
