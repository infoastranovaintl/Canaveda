import { cva, type VariantProps } from "class-variance-authority";

export const buttonVariants = cva(
  [
    "btn-fill inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium whitespace-nowrap",
    "transition-[background-color,color,border-color,box-shadow,opacity] duration-300",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        primary:
          "border border-primary bg-primary text-primary-foreground [--btn-fill:var(--color-accent-fill)]",
        secondary:
          "border border-border-strong bg-transparent text-foreground [--btn-fill:var(--color-accent-fill)]",
        outline:
          "border border-border-strong bg-transparent text-foreground [--btn-fill:var(--color-accent-fill)]",
        ghost:
          "border border-border-strong bg-transparent text-foreground [--btn-fill:var(--color-accent-fill)]",
        danger: "border border-danger bg-transparent text-danger [--btn-fill:var(--color-danger)]",
      },
      size: {
        sm: "h-9 px-4",
        md: "h-11 px-6",
        lg: "h-12 px-7 text-base",
        icon: "size-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
