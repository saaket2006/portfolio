import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { InternalPageShell } from "@/components/internal-page-shell";

export const metadata: Metadata = {
  title: "Page Not Found",
};

export default function NotFound() {
  return (
    <InternalPageShell activeHref="">
      <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
        <p className="font-display text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground">
          404
        </p>
        <h1 className="font-display mt-3 text-4xl font-bold tracking-[-0.04em] text-foreground sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          The requested route or project case study does not exist yet.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-surface sm:min-h-0"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>Return Home</span>
          </Link>
          <Link
            href="/projects"
            className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-surface sm:min-h-0"
          >
            Projects
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-surface sm:min-h-0"
          >
            Contact
          </Link>
        </div>
      </div>
    </InternalPageShell>
  );
}
