"use client";

import Image from "next/image";
import type {
  FunActivityItem,
  FunSportItem,
} from "@/types/portfolio";
import { FunCarouselControls, FunCarouselTrack, useFunCarousel } from "./fun-carousel";
import { funCarouselItemClass } from "./fun-carousel-card";

interface FunSportsSectionProps {
  followedSports: readonly FunSportItem[];
  activities: readonly FunActivityItem[];
}

export function FunSportsSection({
  followedSports,
  activities,
}: FunSportsSectionProps) {
  const { scrollerRef, scrollByAmount, canPrev, canNext } = useFunCarousel();

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-muted-foreground">
          What I follow
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:w-7/12">
          {followedSports.map((sport) => (
            <FollowedSportCard key={sport.id} sport={sport} />
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-muted-foreground">
            What keeps me active
          </h3>
          <div className="flex items-center gap-2">
            <FunCarouselControls label="physical activities" scrollByAmount={scrollByAmount} canPrev={canPrev} canNext={canNext} />
          </div>
        </div>

        <FunCarouselTrack label="Physical activities library" scrollerRef={scrollerRef}>
          {activities.map((activity) => (
            <FunActivityCard key={activity.id} activity={activity} carousel />
          ))}
        </FunCarouselTrack>
      </div>
    </div>
  );
}

export function FollowedSportCard({ sport }: { sport: FunSportItem }) {
  return (
    <article
      className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <Image
        src={sport.image}
        unoptimized={sport.image.startsWith("/api/media/")}
        alt={`${sport.title} photography`}
        fill
        loading="lazy"
        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 320px"
        className="object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 p-4 text-white">
        <h4 className="font-display mt-0.5 text-lg font-bold tracking-tight">
          {sport.title}
        </h4>
      </div>
    </article>
  );
}

export function FunActivityCard({ activity, carousel = false }: {
  activity: FunActivityItem;
  carousel?: boolean;
}) {
  return (
    <article
      className={`overflow-hidden rounded-2xl border border-border bg-surface/50 p-3${carousel ? ` ${funCarouselItemClass}` : ""}`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-background">
        <Image
          src={activity.image}
          unoptimized={activity.image.startsWith("/api/media/")}
          alt={activity.title}
          fill
          loading="lazy"
          sizes={carousel ? "(max-width: 639px) 152px, 184px" : "(max-width: 768px) 45vw, 22vw"}
          className="object-cover"
        />
      </div>
      <h4 className="font-display mt-3 text-sm font-bold tracking-tight text-foreground">
        {activity.title}
      </h4>
    </article>
  );
}
