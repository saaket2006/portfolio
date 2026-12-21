"use client";

import { ArrowUpRight } from "lucide-react";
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
    <div>
      <div className="flex justify-end">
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
    </div>
  );
}
