"use client";

import { Eye } from "lucide-react";
import Image from "next/image";
import type { CertificateItem } from "@/types/portfolio";

interface CertificateCardProps {
  certificate: CertificateItem;
  onView: (certificate: CertificateItem) => void;
}

export function CertificateCard({ certificate, onView }: CertificateCardProps) {
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-border bg-background p-4 transition-all duration-200 ease-out focus-within:z-20 focus-within:scale-[1.03] focus-within:border-foreground/20 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:focus-within:scale-100 [@media(hover:hover)]:hover:z-20 [@media(hover:hover)]:hover:scale-[1.03] [@media(hover:hover)]:hover:border-foreground/20">
      {/* Authentic certificate preview preserving aspect ratio */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-surface/50">
        <Image
          src={certificate.thumbnailUrl}
          unoptimized={certificate.thumbnailUrl.startsWith("/api/media/")}
          alt={`${certificate.title} certificate preview`}
          fill
          loading="lazy"
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 44vw, 280px"
          className="object-contain p-1.5"
        />
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2">
        <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          {certificate.credentialType}
        </span>
        {certificate.issueDate && (
          <span className="text-[11px] text-muted-foreground">
            {certificate.issueDate}
          </span>
        )}
      </div>

      <h3 className="font-display mt-2.5 line-clamp-2 text-base leading-snug font-bold tracking-tight text-foreground">
        {certificate.title}
      </h3>

      <p className="mt-1 text-xs font-medium text-muted-foreground">
        {certificate.issuer}
      </p>

      <div className="mt-auto pt-4">
        <button
          type="button"
          onClick={() => onView(certificate)}
          className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-xl border border-border bg-surface/60 px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-accent/40 hover:bg-surface hover:text-accent sm:min-h-0"
        >
          <span>View Certificate</span>
          <Eye aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}
