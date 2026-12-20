"use client";

import { Clapperboard } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { PORTFOLIO_EASE } from "@/lib/motion";
import type { FunMediaItem } from "@/types/portfolio";
import { FunCarouselControls, FunCarouselTrack, useFunCarousel } from "./fun-carousel";
import { funCarouselItemClass } from "./fun-carousel-card";
import { FunMediaCard } from "./fun-media-card";

interface FunMediaSectionProps {
  movies: readonly FunMediaItem[];
  series: readonly FunMediaItem[];
}

type MediaTab = "movies" | "series";

const MEDIA_TABS: ReadonlyArray<{ id: MediaTab; label: string }> = [
  { id: "movies", label: "Movies & Franchises" },
  { id: "series", label: "TV Series" },
];

export function FunMediaSection({ movies, series }: FunMediaSectionProps) {
  const [activeTab, setActiveTab] = useState<MediaTab>("movies");
  const prefersReducedMotion = useReducedMotion();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const { scrollerRef, scrollByAmount, canPrev, canNext } = useFunCarousel(activeTab);
  const items = activeTab === "movies" ? movies : series;

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % MEDIA_TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + MEDIA_TABS.length) % MEDIA_TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = MEDIA_TABS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextTab = MEDIA_TABS[nextIndex];
      if (nextTab) {
        setActiveTab(nextTab.id);
        tabRefs.current[nextIndex]?.focus();
      }
    }
  };

  return (
    <section
      id="fun-media"
      aria-labelledby="media-heading"
      className="scroll-mt-20 space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.12em] uppercase text-accent-secondary">
            <Clapperboard aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Movies &amp; Series</span>
          </p>
          <h2
            id="media-heading"
            className="font-display mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            One more episode.
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Media categories"
            className="inline-flex rounded-full border border-border bg-surface/70 p-1"
          >
            {MEDIA_TABS.map((tab, index) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  id={`fun-media-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="fun-media-tabpanel"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className={`relative min-h-[44px] cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring sm:min-h-0 ${
                    isActive
                      ? "text-background"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="fun-media-tab-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 360, damping: 32 }
                      }
                      className="absolute inset-0 rounded-full bg-foreground"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
          <FunCarouselControls label={activeTab} scrollByAmount={scrollByAmount} canPrev={canPrev} canNext={canNext} />
        </div>
      </div>

      <div
        id="fun-media-tabpanel"
        role="tabpanel"
        aria-labelledby={`fun-media-tab-${activeTab}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: PORTFOLIO_EASE }}
          >
            <FunCarouselTrack label={activeTab === "movies" ? "Movies and franchises library" : "TV series library"} scrollerRef={scrollerRef}>
              {items.map((item) => (
                <FunMediaCard key={item.id} item={item} carousel />
              ))}
              {activeTab === "movies" && (
                <article className={funCarouselItemClass}>
                  <div className="grid aspect-[2/3] w-full place-items-center rounded-2xl border border-dashed border-accent-secondary/50 bg-accent-secondary/8 p-4 text-center">
                    <h3 className="font-display text-sm font-semibold leading-snug text-foreground sm:text-base">
                      And many, many more… 🍿
                    </h3>
                  </div>
                </article>
              )}
            </FunCarouselTrack>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
