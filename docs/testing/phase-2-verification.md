# Phase 2 verification

Date: 2026-12-14

## Scope

Phase 2 adds the full theme and component system, motion foundations, component tests
with accessibility checks, and an internal design reference route.

## Commands run

```bash
pnpm install
pnpm format
pnpm check
```

`pnpm check` runs formatting, lint, TypeScript, unit tests and the production build.

## Results

| Check                                | Result  |
| ------------------------------------ | ------- |
| Prettier formatting                  | Pass    |
| ESLint, 9 workspace packages         | Pass    |
| TypeScript, 9 workspace packages     | Pass    |
| Unit and component tests, 6 packages | 41 pass |
| Next.js production build             | Pass    |
| Development `GET /design`            | 200     |
| Production `GET /`                   | 200     |
| Production `GET /api/health`         | 200     |
| Production `GET /design`             | 404     |

The 41 tests are 32 existing unit tests plus 9 component tests:

| File              | Tests | Coverage                             |
| ----------------- | ----- | ------------------------------------ |
| `button.test.tsx` | 3     | click, `asChild` link, loading state |
| `dialog.test.tsx` | 2     | open, Escape close, axe check        |
| `tabs.test.tsx`   | 2     | panel switching, axe check           |
| `field.test.tsx`  | 2     | label, hint, error wiring, axe check |

The axe checks run against the rendered component subtree with page-level rules
disabled. Colour contrast is not measured in jsdom.

## Build routes

```text
○ /                static
○ /_not-found      static
ƒ /api/health      dynamic
○ /design          static build output, 404 at runtime in production
```

`/design` calls `notFound()` when `NODE_ENV` is not `development`, so the production
server returns 404 even though the route appears in the build summary.

## Browser checks

The development server ran at `http://localhost:3001` because port 3000 was already in
use. The internal page was opened at `/design`.

- The component gallery rendered in light and dark mode.
- The dialog opened with a title, trapped focus, and closed with Escape.
- The sheet opened from the right and closed with Escape.
- Tabs switched from Details to Orders.
- The accordion opened and closed.
- The homepage rendered at 390 px and 1440 px with no horizontal page overflow.
- The theme toggle switched the homepage to dark mode and stored `dark`.
- Lenis added its root class and hash navigation to `#fibres` landed the section at the
  top of the viewport.
- The direction panel reveal ended at opacity 1 and zero translation after scrolling.

Browser screenshots in this environment are scaled inside the Desktop preview panel.
DOM measurements were used for overflow, focus and geometry checks.

## Production check

The first `next start` attempt failed on purpose because production environment
variables were absent. The production guard named the missing keys and stopped the
server.

With throwaway local values for the guard and no database connection, the production
server returned 200 for `/`, 200 for `/api/health` and 404 for `/design`. No production
data was read or written.

## Not verified yet

- Reduced-motion behaviour in a real browser; the code path exists but was not emulated.
- A full-page axe audit in the browser; only component-subtree checks ran.
- Safari, Firefox, real touch devices, zoom and screen-reader passes.
- Contrast on real product photography and final content.
- Catalogue, authentication, media, checkout, payments and administration do not exist
  yet and are not part of this phase.
