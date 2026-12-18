import Image from "next/image";
import { FunCarouselPoster } from "./fun-carousel-card";
import type { FunMediaItem } from "@/types/portfolio";

interface FunMediaCardProps {
  item: FunMediaItem;
  carousel?: boolean;
}

export function FunMediaCard({ item, carousel }: FunMediaCardProps) {
  const isContain = item.fit === "contain";

  if (carousel) {
    return (
      <FunCarouselPoster
        title={item.title}
        subtitle={item.subtitle}
        src={item.image}
        alt={item.title + " poster"}
        contain={isContain}
      />
    );
  }

  return (
    <article className="group flex flex-col">
      <div
        className={`relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-border transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:scale-100 [@media(hover:hover)]:group-hover:-translate-y-1 [@media(hover:hover)]:group-hover:scale-[1.03] [@media(hover:hover)]:group-hover:border-foreground/25 ${
          isContain ? "bg-foreground" : "bg-surface"
        }`}
      >
        <Image
          src={item.image}
          unoptimized={item.image.startsWith("/api/media/")}
          alt={`${item.title} poster`}
          fill
          loading="lazy"
          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 180px"
          className={isContain ? "object-contain p-5" : "object-cover"}
        />
      </div>

      <h3 className="font-display mt-2.5 text-sm leading-snug font-semibold tracking-tight text-foreground">
        {item.title}
      </h3>
      {item.subtitle && (
        <p className="mt-0.5 text-xs text-muted-foreground">{item.subtitle}</p>
      )}
    </article>
  );
}
