"use client";

import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { PORTFOLIO_EASE } from "@/lib/motion";
import type {
  FunActivityItem,
  FunGameItem,
  FunMediaItem,
  FunSportItem,
} from "@/types/portfolio";
import { FunGamingSection } from "./fun-gaming-section";
import { FunIntroShortcuts } from "./fun-intro-shortcuts";
import { FunMediaSection } from "./fun-media-section";
import { FunSportsSection } from "./fun-sports-section";

interface FunSectionProps {
  games: readonly FunGameItem[];
  steamUrl: string;
  movies: readonly FunMediaItem[];
  series: readonly FunMediaItem[];
  followedSports: readonly FunSportItem[];
  activities: readonly FunActivityItem[];
}

export function FunSection({
  games,
  steamUrl,
  movies,
  series,
  followedSports,
  activities,
}: FunSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-16">
        {/* Intro + Interactive Shortcuts */}
        <div>
          <motion.header
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: PORTFOLIO_EASE }}
            className="max-w-2xl"
          >
            <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-muted-foreground">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-accent"
              />
              04 / BEYOND THE KEYBOARD
            </p>
            <h1 className="font-display mt-3 text-4xl leading-[1.03] font-bold tracking-[-0.04em] text-foreground sm:text-5xl">
              Life outside the code.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              A little bit of everything I enjoy when I&apos;m not building
              things.
            </p>
          </motion.header>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: PORTFOLIO_EASE, delay: 0.08 }}
          >
            <FunIntroShortcuts />
          </motion.div>
        </div>

        {/* 1. Gaming */}
        <FunGamingSection games={games} steamUrl={steamUrl} />

        {/* 2. Movies & Series */}
        <FunMediaSection movies={movies} series={series} />

        {/* 3. Sports */}
        <FunSportsSection
          followedSports={followedSports}
          activities={activities}
        />
      </div>
    </MotionConfig>
  );
}
