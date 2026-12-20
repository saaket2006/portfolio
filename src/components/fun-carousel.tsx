"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type ReactNode, type Ref } from "react";

const SLIDE_DURATION_MS = 450;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function useFunCarousel(resetKey?: string) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isAnimatingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateBounds = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) {
      setCanPrev(false);
      setCanNext(false);
      return;
    }
    const maxScrollLeft = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    setCanPrev(scroller.scrollLeft > 1);
    setCanNext(scroller.scrollLeft < maxScrollLeft - 1);
  }, []);

  const cancelAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const scroller = scrollerRef.current;
    if (scroller) {
      scroller.style.scrollSnapType = "";
    }
    isAnimatingRef.current = false;
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    updateBounds();

    const handleScroll = () => updateBounds();
    scroller.addEventListener("scroll", handleScroll, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        if (!isAnimatingRef.current) updateBounds();
      });
      resizeObserver.observe(scroller);
    }
    window.addEventListener("resize", updateBounds, { passive: true });

    return () => {
      cancelAnimation();
      scroller.removeEventListener("scroll", handleScroll);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updateBounds);
    };
  }, [cancelAnimation, resetKey, updateBounds]);

  useEffect(() => {
    if (resetKey === undefined) return;
    cancelAnimation();
    const scroller = scrollerRef.current;
    if (scroller) {
      scroller.scrollLeft = 0;
    }
    const frame = window.requestAnimationFrame(() => updateBounds());
    return () => window.cancelAnimationFrame(frame);
  }, [cancelAnimation, resetKey, updateBounds]);

  const scrollByAmount = useCallback(
    (direction: "prev" | "next") => {
      const scroller = scrollerRef.current;
      if (!scroller || isAnimatingRef.current) return;

      const maxScrollLeft = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
      if (maxScrollLeft <= 1) return;

      const children = Array.from(scroller.children).filter(
        (el): el is HTMLElement => el instanceof HTMLElement,
      );
      if (children.length === 0) return;

      const firstCard = children[0];
      if (!firstCard) return;
      const secondCard = children[1];
      const gap = secondCard
        ? Math.max(0, secondCard.offsetLeft - (firstCard.offsetLeft + firstCard.offsetWidth))
        : 20;
      const cardStep = Math.max(1, firstCard.offsetWidth + gap);
      const visibleCount = Math.max(
        1,
        Math.floor((scroller.clientWidth + gap + 1) / cardStep),
      );
      const groupDelta = visibleCount * cardStep;

      const currentLeft = scroller.scrollLeft;
      const rawTarget =
        direction === "next" ? currentLeft + groupDelta : currentLeft - groupDelta;
      const targetLeft = Math.max(0, Math.min(maxScrollLeft, Math.round(rawTarget)));

      if (Math.abs(targetLeft - currentLeft) <= 1) {
        updateBounds();
        return;
      }

      if (prefersReducedMotion) {
        scroller.scrollLeft = targetLeft;
        updateBounds();
        return;
      }

      isAnimatingRef.current = true;
      scroller.style.scrollSnapType = "none";
      const startLeft = currentLeft;
      const distance = targetLeft - startLeft;
      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / SLIDE_DURATION_MS);
        const eased = easeInOutCubic(progress);
        scroller.scrollLeft = startLeft + distance * eased;

        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          scroller.scrollLeft = targetLeft;
          scroller.style.scrollSnapType = "";
          rafRef.current = null;
          isAnimatingRef.current = false;
          updateBounds();
        }
      };

      rafRef.current = window.requestAnimationFrame(tick);
    },
    [prefersReducedMotion, updateBounds],
  );

  return { scrollerRef, scrollByAmount, canPrev, canNext };
}

export function FunCarouselControls({
  label,
  scrollByAmount,
  canPrev,
  canNext,
}: {
  label: string;
  scrollByAmount: (direction: "prev" | "next") => void;
  canPrev: boolean;
  canNext: boolean;
}) {
  return (
    <div className="hidden items-center gap-1.5 sm:flex">
      <button
        type="button"
        disabled={!canPrev}
        aria-label={`Scroll ${label} left`}
        onClick={() => scrollByAmount("prev")}
        className="cursor-pointer rounded-full border border-border bg-background p-2 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-muted-foreground"
      >
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
      </button>
      <button
        type="button"
        disabled={!canNext}
        aria-label={`Scroll ${label} right`}
        onClick={() => scrollByAmount("next")}
        className="cursor-pointer rounded-full border border-border bg-background p-2 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-muted-foreground"
      >
        <ChevronRight aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
}

export function FunCarouselTrack({
  label,
  scrollerRef,
  children,
  className,
}: {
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
