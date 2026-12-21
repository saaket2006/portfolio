"use client";

import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { Clapperboard, Gamepad2, Trophy } from "lucide-react";
import { PORTFOLIO_EASE } from "@/lib/motion";
import type {
  FunActivityItem,
  FunGameItem,
  FunMediaItem,
  FunSportItem,
} from "@/types/portfolio";
import { FunGamingSection } from "./fun-gaming-section";
import { FunAccordion } from "./fun-accordion";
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
      <div className="space-y-10 sm:space-y-12">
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

        <div className="space-y-4 sm:space-y-6">
          <FunAccordion
            id="fun-gaming"
            label="Gaming"
            summary="My virtual worlds."
            icon={Gamepad2}
            labelClassName="text-accent"
          >
            <FunGamingSection games={games} steamUrl={steamUrl} />
          </FunAccordion>
          <FunAccordion
            id="fun-media"
            label="Movies & Series"
            summary="One more episode."
            icon={Clapperboard}
            labelClassName="text-accent-secondary"
          >
            <FunMediaSection movies={movies} series={series} />
          </FunAccordion>
          <FunAccordion
            id="fun-sports"
            label="Sports"
            summary="Beyond the screen."
            icon={Trophy}
            labelClassName="text-muted-foreground [&_svg]:text-accent"
          >
            <FunSportsSection followedSports={followedSports} activities={activities} />
          </FunAccordion>
        </div>
      </div>
    </MotionConfig>
  );
}
