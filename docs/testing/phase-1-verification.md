# Phase 1 verification

Date: 2026-12-14

## Commands run

```bash
pnpm format
pnpm check
```

`pnpm check` runs formatting, lint, TypeScript, unit tests and the production build.

## Results

| Check                            | Result                           |
| -------------------------------- | -------------------------------- |
| Prettier formatting              | Pass                             |
| ESLint, 8 workspace packages     | Pass                             |
| TypeScript, 8 workspace packages | Pass                             |
| Unit tests, 5 packages           | 32 pass                          |
| Next.js production build         | Pass                             |
| Dev server, `GET /`              | 200                              |
| Dev server, `GET /api/health`    | 200                              |
| Light and dark theme toggle      | Pass                             |
| Desktop layout at 1440 px        | Reviewed                         |
| Mobile layout at 390 px          | Reviewed, no horizontal overflow |

Unit tests cover money arithmetic, the role and permission matrix, environment
validation, reusable input schemas and theme token completeness. The web application
has no component tests yet; they start in Phase 2.

Build routes:

```text
○ /                static
○ /_not-found      static
ƒ /api/health      dynamic
```

## Notes

- The development server used port 3001 because port 3000 was already in use on this
  machine. The preview tab uses `http://localhost:3001`.
- The preview page hydrated correctly on `localhost`. Requests to `127.0.0.1` were
  rejected by the Next.js development server in this environment.
- The floating Next.js indicator in development is framework tooling, not part of the
  site.

## Not verified yet

Database migrations, authentication, media uploads, checkout, payments, administration,
SEO crawlers, accessibility automation and deployment do not exist yet. They belong to
later phases and must not be reported as working.
