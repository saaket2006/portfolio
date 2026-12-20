"use client";

import { ArrowUpRight, Gamepad2 } from "lucide-react";
import { FunCarouselControls, FunCarouselTrack, useFunCarousel } from "./fun-carousel";
import type { FunGameItem } from "@/types/portfolio";
import { FunGameCard } from "./fun-game-card";

interface FunGamingSectionProps {
  games: readonly FunGameItem[];
  steamUrl: string;
}

export function FunGamingSection({ games, steamUrl }: FunGamingSectionProps) {
  const { scrollerRef, scrollByAmount, canPrev, canNext } = useFunCarousel();

  return (
    <section
      id="fun-gaming"
      aria-labelledby="gaming-heading"
      className="relative scroll-mt-20 overflow-hidden rounded-3xl border border-border bg-surface/40 p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.12em] uppercase text-accent">
            <Gamepad2 aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Gaming</span>
          </p>
          <h2
            id="gaming-heading"
            className="font-display mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            My virtual worlds.
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <FunCarouselControls label="games" scrollByAmount={scrollByAmount} canPrev={canPrev} canNext={canNext} />

          <a
            href={steamUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent sm:min-h-0"
          >
            <span>Steam Profile</span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
            />
          </a>
        </div>
      </div>

      <FunCarouselTrack label="Favourite games library" scrollerRef={scrollerRef} className="mt-6">
        {games.map((game) => (
          <FunGameCard key={game.id} game={game} />
        ))}
      </FunCarouselTrack>
    </section>
  );
}
