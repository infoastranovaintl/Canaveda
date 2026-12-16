"use client";

import { Slot } from "@radix-ui/react-slot";
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type FocusEventHandler,
  type PointerEventHandler,
} from "react";

import { cn } from "../lib/cn";

import { buttonVariants, type ButtonVariantProps } from "./button-variants";

export type ButtonProps = ComponentProps<"button"> &
  ButtonVariantProps & {
    asChild?: boolean;
    loading?: boolean;
  };

const HOLD_MS = 500;
const RELEASE_MS = 500;

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  type,
  onPointerDown,
  onPointerUp,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: ButtonProps) {
  const [filled, setFilled] = useState(false);
  const holdTimer = useRef<number | null>(null);
  const releaseTimer = useRef<number | null>(null);
  const engaged = useRef(new Set<string>());

  const clearTimers = () => {
    if (holdTimer.current !== null) {
      window.clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    if (releaseTimer.current !== null) {
      window.clearTimeout(releaseTimer.current);
      releaseTimer.current = null;
    }
  };

  useEffect(() => () => clearTimers(), []);

  const startHold = () => {
    if (disabled || loading) return;
    clearTimers();
    holdTimer.current = window.setTimeout(() => {
      setFilled(true);
      holdTimer.current = null;
    }, HOLD_MS);
  };

  const endHold = () => {
    clearTimers();
    releaseTimer.current = window.setTimeout(() => {
      setFilled(false);
      releaseTimer.current = null;
    }, RELEASE_MS);
  };

  const engage = (source: string) => {
    engaged.current.add(source);
    if (engaged.current.size === 1) startHold();
  };

  const disengage = (source: string) => {
    engaged.current.delete(source);
    if (engaged.current.size === 0) endHold();
  };

  const handlePointerDown: PointerEventHandler<HTMLButtonElement> = (e) => onPointerDown?.(e);
  const handlePointerUp: PointerEventHandler<HTMLButtonElement> = (e) => onPointerUp?.(e);
  const handlePointerEnter: PointerEventHandler<HTMLButtonElement> = (e) => {
    onPointerEnter?.(e);
    if (e.pointerType !== "touch") engage("pointer");
  };
  const handlePointerLeave: PointerEventHandler<HTMLButtonElement> = (e) => {
    onPointerLeave?.(e);
    disengage("pointer");
  };
  const handleFocus: FocusEventHandler<HTMLButtonElement> = (e) => {
    onFocus?.(e);
    engage("focus");
  };
  const handleBlur: FocusEventHandler<HTMLButtonElement> = (e) => {
    onBlur?.(e);
    disengage("focus");
  };

  const classes = cn(buttonVariants({ variant, size }), filled && "btn-filled", className);
  const data = { "data-filled": filled ? "true" : undefined };

  if (asChild) {
    return (
      <Slot
        className={classes}
        {...data}
        onPointerDown={handlePointerDown as never}
        onPointerUp={handlePointerUp as never}
        onPointerEnter={handlePointerEnter as never}
        onPointerLeave={handlePointerLeave as never}
        onFocus={handleFocus as never}
        onBlur={handleBlur as never}
        {...props}
      >
        {children}
      </Slot>
    );
  }

  return (
    <button
      className={classes}
      type={type ?? "button"}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...data}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      {...props}
    >
      {loading ? (
        <>
          <span
            className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            aria-hidden="true"
          />
          <span className="sr-only">Loading</span>
        </>
      ) : null}
      {children}
    </button>
  );
}
