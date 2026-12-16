"use client";

import { Button, cn } from "@canaveda/ui";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "canaveda-theme";
const TRANSITION_CLASS = "theme-transition";
const TRANSITION_MS = 320;

export function ThemeToggle({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
} = {}) {
  function toggleTheme() {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reduceMotion) {
      root.classList.add(TRANSITION_CLASS);
      window.setTimeout(() => root.classList.remove(TRANSITION_CLASS), TRANSITION_MS);
    }

    const isDark = root.classList.toggle("dark");

    root.style.colorScheme = isDark ? "dark" : "light";

    try {
      window.localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      // Storage can be unavailable in private or restricted browser contexts.
    }
  }

  if (compact) {
    return (
      <Button
        variant="outline"
        size="icon"
        onClick={toggleTheme}
        aria-label="Switch colour theme"
        title="Switch colour theme"
        className={cn("size-9 w-auto border-border-strong text-foreground", className)}
      >
        <Sun
          className="size-4 transition-transform duration-300 group-hover:rotate-12 dark:hidden"
          aria-hidden="true"
        />
        <Moon
          className="hidden size-4 transition-transform duration-300 group-hover:-rotate-12 dark:block"
          aria-hidden="true"
        />
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggleTheme}
      aria-label="Switch colour theme"
      title="Switch colour theme"
      className={cn(
        "group w-auto justify-start gap-2.5 border-border-strong px-4 text-foreground",
        className,
      )}
    >
      <Sun
        className="size-4 transition-transform duration-300 group-hover:rotate-12 dark:hidden"
        aria-hidden="true"
      />
      <Moon
        className="hidden size-4 transition-transform duration-300 group-hover:-rotate-12 dark:block"
        aria-hidden="true"
      />
      <span className="dark:hidden">Dark mode</span>
      <span className="hidden dark:inline">Light mode</span>
    </Button>
  );
}
