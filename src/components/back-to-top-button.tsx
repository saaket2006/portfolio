"use client";

import { ArrowUp } from "lucide-react";
import { useReducedMotion } from "motion/react";

export function BackToTopButton() {
  const prefersReducedMotion = useReducedMotion();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="group inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-surface sm:min-h-0"
    >
      <span>Back to Top</span>
      <ArrowUp
        aria-hidden="true"
        className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:text-foreground"
      />
    </button>
  );
}
