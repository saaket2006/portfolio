import Image from "next/image";
import type { ProjectMedia as ProjectMediaType } from "@/types/portfolio";

interface ProjectMediaProps {
  media: ProjectMediaType;
  priority?: boolean;
  sizes?: string;
  variant?: "card" | "detail";
}

export function ProjectMedia({
  media,
  priority = false,
  sizes = "(max-width: 768px) 92vw, (max-width: 1200px) 45vw, 380px",
  variant = "card",
}: ProjectMediaProps) {
  if (media.type === "image") {
    const isContain = media.fit === "contain";
    return (
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border ${
          isContain ? "bg-background" : "bg-surface"
        }`}
      >
        <Image
          src={media.src}
          unoptimized={media.src.startsWith("/api/media/")}
          alt={media.alt}
          fill
          priority={priority}
          sizes={sizes}
          className={
            isContain ? "object-contain p-2" : "object-cover object-top"
          }
        />
      </div>
    );
  }

  const isDetail = variant === "detail";

  return (
    <div
      className={`relative flex w-full flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface/80 ${
        isDetail ? "gap-5 p-6 sm:p-7" : "aspect-[16/10] p-4 sm:p-5"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-muted-foreground">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-accent"
          />
          {media.label}
        </span>
        <span className="font-display text-[11px] font-medium text-muted-foreground">
          Architecture
        </span>
      </div>

      <div
        className={`grid gap-2.5 ${
          isDetail
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
            : "my-auto grid-cols-2 pt-2"
        }`}
      >
        {media.steps.map((step, index) => (
          <div
            key={step}
            className={`flex items-start gap-2 rounded-lg border border-border bg-background/90 ${
              isDetail ? "px-3.5 py-3" : "px-2.5 py-2"
            }`}
          >
            <span className="font-display mt-0.5 text-[10px] font-bold text-accent">
              0{index + 1}
            </span>
            <span
              className={`leading-tight font-medium text-foreground ${
                isDetail ? "text-xs sm:text-sm" : "text-[11px]"
              }`}
            >
              {step}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
