export const fontFamilies = {
  display: "var(--font-geom), sans-serif",
  sans: "var(--font-geom), sans-serif",
} as const;

export const fontWeights = {
  regular: 400,
  medium: 500,
  semibold: 600,
} as const;

/**
 * Display sizes are intentionally restrained. The scale maps to Tailwind's text
 * utilities where possible; larger editorial sizes are used only in hero sections.
 */
export const typeScale = {
  "2xs": "0.6875rem",
  xs: "0.75rem",
  sm: "0.875rem",
  base: "1rem",
  lg: "1.125rem",
  xl: "1.25rem",
  "2xl": "1.5rem",
  "3xl": "1.875rem",
  "4xl": "2.25rem",
  "5xl": "3rem",
  "6xl": "3.75rem",
  "7xl": "4.5rem",
} as const;
