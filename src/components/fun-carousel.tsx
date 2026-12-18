"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useRef, type ReactNode, type Ref } from "react";

export function useFunCarousel() {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  function scrollByAmount(direction: "prev" | "next") {
    scrollerRef.current?.scrollBy({
      left: direction === "next" ? 320 : -320,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  return { scrollerRef, scrollByAmount };
}

export function FunCarouselControls({ label, scrollByAmount }: {
  label: string;
  scrollByAmount: (direction: "prev" | "next") => void;
}) {
  return (
    <div className="hidden items-center gap-1.5 sm:flex">
      <button
        type="button"
        aria-label={`Scroll ${label} left`}
        onClick={() => scrollByAmount("prev")}
        className="cursor-pointer rounded-full border border-border bg-background p-2 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
      >
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
      </button>
      <button
        type="button"
        aria-label={`Scroll ${label} right`}
        onClick={() => scrollByAmount("next")}
        className="cursor-pointer rounded-full border border-border bg-background p-2 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
      >
        <ChevronRight aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
}

export function FunCarouselTrack({ label, scrollerRef, children, className }: {
  label: string;
  scrollerRef: Ref<HTMLDivElement>;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className ? `relative ${className}` : "relative"}>
      <div
        ref={scrollerRef}
        tabIndex={0}
        aria-label={label}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-2 pt-3 pb-4 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-focus-ring [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-surface/90 to-transparent sm:hidden"
      />
    </div>
  );
}
