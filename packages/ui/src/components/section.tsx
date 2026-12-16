import type { ComponentProps } from "react";

import { cn } from "../lib/cn";

const sectionSpacing = {
  compact: "py-12 lg:py-16",
  regular: "py-16 lg:py-24",
  spacious: "py-20 lg:py-32",
} as const;

export type SectionProps = ComponentProps<"section"> & {
  spacing?: keyof typeof sectionSpacing;
};

export function Section({ className, spacing = "regular", ...props }: SectionProps) {
  return <section className={cn(sectionSpacing[spacing], className)} {...props} />;
}
