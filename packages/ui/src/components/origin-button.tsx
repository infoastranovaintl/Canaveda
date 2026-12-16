"use client";

import { motion } from "framer-motion";
import * as React from "react";
import clsx, { type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function getCoverDiameter(width: number, height: number, x: number, y: number) {
  return Math.ceil(
    2 *
      Math.max(
        Math.hypot(x, y),
        Math.hypot(width - x, y),
        Math.hypot(x, height - y),
        Math.hypot(width - x, height - y),
      ),
  );
}

type OriginButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  children?: React.ReactNode;
  loading?: boolean;
};

const OriginButton = React.forwardRef<HTMLButtonElement, OriginButtonProps>(
  (
    {
      children,
      className,
      disabled = false,
      loading = false,
      onBlur,
      onFocus,
      onKeyDown,
      onKeyUp,
      onPointerEnter,
      onPointerLeave,
      onDrag: _onDrag,
      onDragEnd: _onDragEnd,
      onDragStart: _onDragStart,
      onDragCapture: _onDragCapture,
      onDragEndCapture: _onDragEndCapture,
      onDragEnter: _onDragEnter,
      onDragExit: _onDragExit,
      onDragLeave: _onDragLeave,
      onDragOver: _onDragOver,
      onDrop: _onDrop,
      ...props
    },
    ref,
  ) => {
    void _onDrag;
    void _onDragEnd;
    void _onDragStart;
    void _onDragCapture;
    void _onDragEndCapture;
    void _onDragEnter;
    void _onDragExit;
    void _onDragLeave;
    void _onDragOver;
    void _onDrop;
    const buttonRef = React.useRef<HTMLButtonElement>(null);
    const isDisabled = disabled || loading;
    const [hovered, setHovered] = React.useState(false);
    const [focused, setFocused] = React.useState(false);
    const [origin, setOrigin] = React.useState({ x: 0, y: 0 });
    const [coverSize, setCoverSize] = React.useState(0);
    const showFill = !isDisabled && (hovered || focused);

    React.useImperativeHandle(ref, () => buttonRef.current as HTMLButtonElement);

    const setBottomCenterOrigin = React.useCallback(() => {
      const node = buttonRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const x = rect.width / 2;
      const y = rect.height;
      setOrigin({ x, y });
      setCoverSize(getCoverDiameter(rect.width, rect.height, x, y));
    }, []);

    React.useLayoutEffect(() => {
      if (!showFill) return;
      setBottomCenterOrigin();
    }, [showFill, setBottomCenterOrigin]);

    return (
      <motion.button
        ref={buttonRef}
        type={props.type ?? "button"}
        aria-busy={loading || undefined}
        disabled={isDisabled}
        className={cn(
          "relative inline-flex h-11 cursor-pointer touch-manipulation select-none items-center justify-center overflow-hidden rounded-xl px-7 text-sm font-medium tracking-[-0.01em]",
          "border border-[#5E7A3A]/45 bg-transparent text-foreground",
          "transition-colors duration-300 ease-out",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E7A3A]/35 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:pointer-events-none disabled:opacity-50",
          showFill && "text-white",
          className,
        )}
        onPointerEnter={(e) => {
          onPointerEnter?.(e);
          if (!isDisabled) {
            setBottomCenterOrigin();
            setHovered(true);
          }
        }}
        onPointerLeave={(e) => {
          onPointerLeave?.(e);
          setHovered(false);
        }}
        onFocus={(e) => {
          onFocus?.(e);
          if (e.currentTarget.matches(":focus-visible")) {
            setBottomCenterOrigin();
            setFocused(true);
          }
        }}
        onBlur={(e) => {
          onBlur?.(e);
          setFocused(false);
          setHovered(false);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if ((e.key === " " || e.key === "Enter") && !e.defaultPrevented) {
            setBottomCenterOrigin();
            setFocused(true);
          }
        }}
        onKeyUp={(e) => {
          onKeyUp?.(e);
          if (e.key === " " || e.key === "Enter") setFocused(false);
        }}
        whileTap={isDisabled ? undefined : { scale: 0.985 }}
        {...(props as unknown as Omit<
          React.ComponentProps<typeof motion.button>,
          | "ref"
          | "onDrag"
          | "onDragEnd"
          | "onDragStart"
          | "onDragCapture"
          | "onDragEndCapture"
          | "onAnimationStart"
          | "onAnimationEnd"
          | "onAnimationIteration"
        >)}
      >
        <motion.span
          aria-hidden
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#5E7A3A]"
          initial={false}
          animate={{ scale: showFill && coverSize > 0 ? 1 : 0 }}
          style={{ height: coverSize, left: origin.x, top: origin.y, width: coverSize }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
        />
        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          {children}
        </span>
      </motion.button>
    );
  },
);

OriginButton.displayName = "OriginButton";

export { OriginButton };
export type { OriginButtonProps };
