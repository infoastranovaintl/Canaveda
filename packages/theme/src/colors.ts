/**
 * Raw palette. Components must not use these values directly; they consume semantic
 * tokens through Tailwind utilities such as `bg-background` and `text-foreground`.
 */
export const palette = {
  ivory: "#f7f4ec",
  parchment: "#fcfaf5",
  stone: "#eee9dc",
  ink: "#20291b",
  moss: "#56604f",
  forest: "#2e4a1f",
  ochre: "#8a5c25",
  sand: "#ddd6c6",
  sandStrong: "#c6bca7",
  clay: "#8c2f24",
  charcoal: "#0e120d",
  pine: "#161b14",
  lichen: "#1f261b",
  sage: "#c5d5a3",
  linen: "#f2f0e6",
  mist: "#a7ae9d",
  mossDark: "#283124",
  mossDarker: "#3e4a36",
  copper: "#ddb47c",
  forestDeep: "#203716",
  sageSoft: "#c9d5ba",
  pinePanel: "#1b2917",
  pineDeep: "#10170d",
  sageMuted: "#b8c4aa",
} as const;

export const semanticColorTokens = [
  "background",
  "surface",
  "surface-muted",
  "foreground",
  "muted-foreground",
  "primary",
  "primary-foreground",
  "accent",
  "accent-foreground",
  "accent-fill",
  "border",
  "border-strong",
  "overlay",
  "ring",
  "success",
  "warning",
  "danger",
  "danger-foreground",
  "panel",
  "panel-deep",
  "panel-foreground",
  "panel-muted",
] as const;

export type SemanticColorToken = (typeof semanticColorTokens)[number];

export type SemanticColors = Readonly<Record<SemanticColorToken, string>>;
