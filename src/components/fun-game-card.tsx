import type { FunGameItem } from "@/types/portfolio";
import { FunCarouselPoster } from "./fun-carousel-card";

interface FunGameCardProps {
  game: FunGameItem;
}

export function FunGameCard({ game }: FunGameCardProps) {
  return (
    <FunCarouselPoster
      title={game.title}
      src={game.image}
      alt={`${game.title} artwork`}
      ambientColor={game.ambientColor}
    />
  );
}
