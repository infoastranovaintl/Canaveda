"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const returning = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      if (returning.current) {
        setVisible(false);
        if (window.scrollY < 10) returning.current = false;
        return;
      }
      setVisible(window.scrollY > 500);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function scrollTop() {
    returning.current = true;
    setVisible(false);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={scrollTop}
      style={{ position: "fixed" }}
      className={`back-to-top btn-fill fixed right-4 bottom-4 z-[90] inline-flex size-11 items-center justify-center rounded-full border border-border-strong bg-background/92 text-foreground shadow-soft backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 sm:right-6 sm:bottom-6 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <ArrowUp className="size-4" aria-hidden="true" />
    </button>
  );
}
