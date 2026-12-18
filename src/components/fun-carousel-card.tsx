import Image from "next/image";

export const funCarouselItemClass = "relative w-44 shrink-0 snap-start rounded-2xl sm:w-52";

export function FunCarouselPoster({ title, subtitle, src, alt, ambientColor, contain }: {
  title: string;
  subtitle?: string;
  src: string;
  alt: string;
  ambientColor?: string;
  contain?: boolean;
}) {
  return (
    <article
      tabIndex={0}
      className={`group ${funCarouselItemClass} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus-ring`}
    >
      {ambientColor !== undefined && (
        <div
          aria-hidden="true"
          style={{ backgroundColor: ambientColor }}
          className="pointer-events-none absolute -inset-2 rounded-3xl opacity-0 blur-xl transition-opacity duration-300 group-focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
        />
      )}

      <div className="relative flex flex-col">
        <div className={`relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-border transition-transform duration-200 ease-out group-focus-visible:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 [@media(hover:hover)]:group-hover:scale-[1.04] ${contain ? "bg-foreground" : "bg-surface"}`}>
          <Image
            src={src}
            unoptimized={src.startsWith("/api/media/")}
            alt={alt}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 176px, 208px"
            className={contain ? "object-contain p-5" : "object-cover"}
          />
        </div>
        <h3 className="font-display mt-3 text-sm font-semibold tracking-tight text-muted-foreground transition-colors duration-200 group-focus-visible:text-foreground [@media(hover:hover)]:group-hover:text-foreground">
          {title}
        </h3>
        {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
      </div>
    </article>
  );
}
