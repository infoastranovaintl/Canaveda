# CANAVEDA design system

This document describes the shared theme and component system in `packages/ui` and
`packages/theme`. It is the reference for later catalogue, account, checkout and
administration work.

## Principles

- Material first. The interface stays quiet so fibre, texture and product photography
  can carry the page.
- Semantic tokens only. Components use Tailwind utilities mapped to theme variables and
  never raw colour values.
- No gradients, glass effects, emojis or arbitrary design values. Elevation is limited
  to the two defined shadows.
- Motion is rare and purposeful. The homepage has one scroll reveal, not an animation
  on every section.
- Components are accessible by default and are verified with tests.

## Typography

| Role    | Typeface        | Use                                              |
| ------- | --------------- | ------------------------------------------------ |
| Display | Fraunces        | Headings, material names, editorial statements   |
| Body    | Instrument Sans | Interface text, labels, descriptions, navigation |

Both fonts are loaded through `next/font` in the root layout and exposed as CSS
variables. Display text uses the `.font-display` utility. Body text uses the default
sans stack.

## Colour tokens

The palette is warm and botanical. Values live in `packages/theme/src/palette.ts` and
the light and dark maps. The application maps them to Tailwind v4 theme variables in
`apps/web/src/styles/globals.css`.

| Token                  | Purpose                                      |
| ---------------------- | -------------------------------------------- |
| `background`           | Page background                              |
| `foreground`           | Primary text                                 |
| `surface`              | Cards, menus, inputs and raised panels       |
| `surface-muted`        | Quiet fills, skeleton blocks, pressed states |
| `primary`              | Primary actions and the direction panel      |
| `primary-foreground`   | Text on primary                              |
| `secondary`            | Secondary actions                            |
| `secondary-foreground` | Text on secondary                            |
| `accent`               | Small editorial labels                       |
| `accent-foreground`    | Text on accent                               |
| `success`              | Successful or paid states                    |
| `warning`              | Attention states                             |
| `danger`               | Errors and destructive actions               |
| `border`               | Standard dividers                            |
| `border-strong`        | Input and control borders                    |
| `overlay`              | Dialog and sheet scrim                       |
| `ring`                 | Keyboard focus ring                          |

Theme tokens are defined for light and dark mode. New colours must be added to the
palette, both semantic maps, the CSS variables, the Tailwind mapping and the theme test.

## Layout, radius and elevation

- `Container` centres content at `max-w-7xl` with 24 px gutters, increasing to 40 px on
  large screens. The narrow variant is `max-w-3xl`.
- `Section` provides three vertical rhythms: compact, regular and spacious.
- Radius follows the theme scale. Cards use `rounded-xl`, overlays use `rounded-xl`, and
  the direction panel uses `rounded-3xl`.
- Only `shadow-soft` and `shadow-lifted` are defined. Do not add ad hoc shadows.

## Components

All components are exported from `@canaveda/ui` and follow shadcn/ui composition
patterns on top of Radix primitives.

| Component                    | Notes                                                           |
| ---------------------------- | --------------------------------------------------------------- |
| `Button`                     | Primary, secondary, outline, ghost and danger variants          |
| `Input`, `Textarea`, `Label` | Form controls with shared focus and invalid states              |
| `Field`                      | Label, hint and error wrapper with generated `aria-describedby` |
| `Checkbox`, `Switch`         | Radix controls with visible focus and disabled states           |
| `Select`                     | Radix select with scroll buttons and item indicators            |
| `Badge`                      | Neutral, primary, accent, success, warning, danger and outline  |
| `Alert`                      | Info, success, warning and danger messages                      |
| `Card`                       | Header, title, description, content and footer                  |
| `Skeleton`                   | Loading placeholder that reserves space                         |
| `Separator`                  | Horizontal or vertical divider                                  |
| `Dialog`                     | Modal dialog with overlay, title, description and close         |
| `Sheet`                      | Left or right side panel built on the dialog primitive          |
| `DropdownMenu`               | Items, labels, separators, checkbox and radio items             |
| `Tabs`                       | Keyboard-managed tab list and panels                            |
| `Accordion`                  | Single or multiple expandable sections                          |
| `Tooltip`                    | Short supplementary text on hover and focus                     |
| `Table`                      | Responsive table elements with horizontal scrolling             |
| `Container`, `Section`       | Page width and vertical rhythm                                  |

### Button rules

- Use `asChild` when the action is navigation, for example a link to the catalogue.
- `loading` disables the button and sets `aria-busy`. The accessible name becomes
  "Loading" plus the original label.
- `asChild` and `loading` are not combined. A link should never pretend to be busy.
- Buttons default to `type="button"`; submit buttons must set `type="submit"`.

### Form rules

- A `Field` wraps one control. It passes the id, description ids and invalid state to
  that control.
- Hints and errors are always text, not colour alone.
- The required marker is hidden from assistive technology because the control already
  exposes `aria-required`.

### Overlay rules

- `Dialog` and `Sheet` always include a title. A description is strongly preferred.
- Radix handles focus trapping, Escape, outside interaction and returning focus.
- Close buttons have a visible label for assistive technology and a 24 px target.
- Destructive confirmation belongs in a dialog, never in a tooltip.

## Motion

- `SmoothScroll` starts Lenis in the root layout. It is client-only and does nothing
  when `prefers-reduced-motion: reduce` is set.
- Lenis drives `ScrollTrigger.update` through the GSAP ticker, so scroll position and
  reveals stay in sync.
- `Reveal` is used once, around the direction panel. It moves content 24 px and fades it
  in over 0.8 seconds when the section reaches 85% of the viewport.
- Overlay and accordion motion is CSS-only: 160 ms fades, 180 ms dialog scale and
  220 ms sheet slides, with the accordion using Radix height variables.
- The global reduced-motion rule collapses CSS animation and transition durations.
  Content stays visible if JavaScript fails.

## Icons

- Lucide is the interface icon set: chevrons, checks, close buttons, menu indicators.
- Phosphor is used only for the plant mark that labels material context.
- Do not mix both sets inside one visual context. The material ledger uses Phosphor;
  the controls around it use Lucide or no icon.

## Accessibility

The target is WCAG 2.2 AA.

- Every interactive element has a visible focus ring.
- Form controls have programmatic labels, descriptions and error messages.
- Overlays require titles, trap focus and close with Escape.
- The table scrolls inside its own container rather than overflowing the page.
- Component tests use axe-core for dialogs, tabs and form fields. Colour contrast is
  disabled in jsdom because it cannot be measured there; contrast is reviewed in the
  browser and must be checked again on real content.
- Automated checks do not replace keyboard, screen-reader and zoom testing.

## Development reference

`/design` renders the component gallery in development. It is not linked, sets
`noindex`, and calls `notFound()` outside development. A production request returns 404. Use it to inspect states in light and dark mode; do not treat it as public content.

## Adding a component

1. Add or reuse semantic tokens in `packages/theme`.
2. Build the component in `packages/ui/src/components` with `cn` and existing variants.
3. Export it from `packages/ui/src/index.ts`.
4. Add a focused test with `@canaveda/test-utils` when the component has behaviour.
5. Exercise it in `/design` in both themes.
6. Update this document if the component adds a new rule or pattern.
